import { Controller, Get, NotFoundException, Param, ParseIntPipe, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private prisma: PrismaService) {}

  // Список событий c расчётом booked/remaining
  @Get()
  async list() {
    const events = await this.prisma.event.findMany({
      select: { id: true, name: true, totalSeats: true },
      orderBy: { id: 'asc' },
    });

    const grouped = await this.prisma.booking.groupBy({
      by: ['eventId'],
      _count: { _all: true },
    });
    const countMap = new Map(grouped.map((g) => [g.eventId, g._count._all]));

    return events.map((e) => {
      const booked = countMap.get(e.id) ?? 0;
      return {
        id: e.id,
        name: e.name,
        total_seats: e.totalSeats,
        booked,
        remaining: e.totalSeats - booked,
      };
    });
  }

  // Создать событие
  @Post()
  async create(@Body() dto: CreateEventDto) {
    const created = await this.prisma.event.create({
      data: { name: dto.name, totalSeats: dto.total_seats },
      select: { id: true, name: true, totalSeats: true },
    });
    return {
      id: created.id,
      name: created.name,
      total_seats: created.totalSeats,
    };
  }

  // Проверка остатков (у тебя уже была)
  @Get(':id/availability')
  async availability(@Param('id', ParseIntPipe) id: number) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: { id: true, totalSeats: true },
    });
    if (!event) throw new NotFoundException('event_not_found');

    const booked = await this.prisma.booking.count({ where: { eventId: id } });
    return {
      event_id: event.id,
      total_seats: event.totalSeats,
      booked,
      remaining: event.totalSeats - booked,
    };
  }
}
