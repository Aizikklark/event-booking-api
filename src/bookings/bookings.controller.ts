import { Body, Controller, Delete, HttpCode, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { ReserveDto } from './dto/reserve.dto';
import { UpdateBookingDto } from './dto/update.dto';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post('reserve')
  @HttpCode(201)
  async reserve(@Body() dto: ReserveDto) {
    return this.bookings.reserve(dto.event_id, dto.user_id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookingDto) {
    return this.bookings.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async cancel(@Param('id', ParseIntPipe) id: number) {
    await this.bookings.cancel(id);
  }
}
