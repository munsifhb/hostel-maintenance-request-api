import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsEnum,
  IsPhoneNumber,
  isString,
  IsStrongPassword,
} from 'class-validator';
import { Role } from 'generated/prisma/enums';



export class RegisterUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  password: string;

  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phone : string;

  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email : string;

  

}