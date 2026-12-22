import { IsEnum, IsOptional } from "class-validator";
import { Role } from "generated/prisma/enums";

export class AdminUpdateUserDt0 {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}