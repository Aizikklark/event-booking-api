import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString, Length } from 'class-validator';

export class CreateEventDto {
  @ApiProperty({ example: 'NodeConf 2025' })
  @IsString()
  @Length(1, 255)
  name!: string;

  @ApiProperty({ example: 2, description: 'Общее число мест (>0)' })
  @IsInt()
  @IsPositive()
  total_seats!: number;
}
