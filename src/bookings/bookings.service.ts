import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Создать бронь с защитой от гонок и дублей
  async reserve(eventId: number, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      // Блокируем строку события, чтобы избежать овербукинга
      const rows = await tx.$queryRaw<{ id: number; total_seats: number }[]>`
        SELECT "id", "totalSeats" AS total_seats
        FROM "Event"
        WHERE "id" = ${eventId}
        FOR UPDATE
      `;
      if (rows.length === 0) {
        throw new NotFoundException('event_not_found');
      }

      const totalSeats = rows[0].total_seats;

      // Сколько уже забронировано
      const booked = await tx.booking.count({ where: { eventId } });
      if (booked >= totalSeats) {
        throw new ConflictException('sold_out');
      }

      // Создаём бронь; ловим уникальный индекс (eventId, userId) как already_booked
      try {
        return await tx.booking.create({
          data: { eventId, userId },
          select: { id: true, eventId: true, userId: true, createdAt: true },
        });
      } catch (e: any) {
        if (e?.code === 'P2002') throw new ConflictException('already_booked');
        throw e;
      }
    });
  }

  // Отмена брони
  async cancel(id: number) {
    const existed = await this.prisma.booking.findUnique({ where: { id } });
    if (!existed) throw new NotFoundException('booking_not_found');
    await this.prisma.booking.delete({ where: { id } });
    return; // 204 в контроллере
  }

  // Обновление (смена user_id с соблюдением уникальности (eventId, userId))
  async update(id: number, data: { user_id?: string }) {
    const existed = await this.prisma.booking.findUnique({
      where: { id },
      select: { id: true, eventId: true, userId: true, createdAt: true },
    });
    if (!existed) throw new NotFoundException('booking_not_found');

    const nextUserId = data.user_id ?? existed.userId;
    if (nextUserId === existed.userId) return existed; // нечего менять

    try {
      return await this.prisma.booking.update({
        where: { id },
        data: { userId: nextUserId },
        select: { id: true, eventId: true, userId: true, createdAt: true },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') throw new ConflictException('already_booked');
      throw e;
    }
  }
}
