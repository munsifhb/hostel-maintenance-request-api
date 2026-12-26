import { IsEnum, IsNotEmpty } from "class-validator";
import { Category, Status } from "generated/prisma/enums";


export class AdminMaintenanceRequestUpdateDto {

        @IsEnum(Status)
        @IsNotEmpty()
        status : Status;
}