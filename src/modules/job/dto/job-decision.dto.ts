import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApplicationStatusEnum } from 'src/DB/models/application.model';

const DECISION_STATUSES = [ApplicationStatusEnum.ACCEPTED, ApplicationStatusEnum.REJECTED] as const;

export class JobDecisionDto {
  @IsNotEmpty()
  @IsEnum(DECISION_STATUSES, {
    message: `status must be one of: ${DECISION_STATUSES.join(', ')}`,
  })
  status: ApplicationStatusEnum.ACCEPTED | ApplicationStatusEnum.REJECTED;
}

