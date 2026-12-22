import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsEnum,
} from 'class-validator';
import { Role } from 'generated/prisma/enums';




export class UpdateUserDto {
  
  @IsOptional()
  @IsString()
  name?: string;


  @IsOptional()
  @IsString()
  username: string;


  
  @IsOptional()
  @IsString()
  password?: string;

  @IsEnum(Role)
  @IsOptional()
  role: Role;


}