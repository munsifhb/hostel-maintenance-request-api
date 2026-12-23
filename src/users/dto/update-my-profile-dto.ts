import {
  IsString,
  IsOptional,
  IsPhoneNumber,
  IsEmail,
} from 'class-validator';
import { Role } from 'generated/prisma/enums';




export class UpdateMyProfileDto {
  
  @IsOptional()
  @IsString()
  name?: string;


  @IsOptional()
  @IsString()
  username?: string;


  
  @IsOptional()
  @IsEmail()
  email?: string;



  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phone?: string



}