import { IsInt, IsPositive, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReserveDto {
  @ApiProperty({ example: 1, description: 'ID события' })
  @IsInt()
  @IsPositive()
  event_id!: number;

  @ApiProperty({ example: 'user123', description: 'ID пользователя' })
  @IsString()
  @Length(1, 255)
  user_id!: string;
}
