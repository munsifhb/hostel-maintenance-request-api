import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsPhoneNumber,
  IsStrongPassword,
} from 'class-validator';



export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsStrongPassword()
  @IsString()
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