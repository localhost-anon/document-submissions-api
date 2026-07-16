import { IsIn, IsInt, Min } from 'class-validator';
import { SubmissionStatus } from '../entities/Submission';

export class UpdateStatusDto {
  @IsIn(Object.values(SubmissionStatus))
  status!: SubmissionStatus;

  @IsInt()
  @Min(1)
  version!: number; // the version the caller last read (optimistic-lock token)
}