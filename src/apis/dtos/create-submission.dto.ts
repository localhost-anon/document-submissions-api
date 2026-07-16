import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

export class CreateSubmissionDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsString()
  @IsNotEmpty()
  body!: string;

  @IsOptional()
  @IsDateString()
  referenceDate?: string;
}