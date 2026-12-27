import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Delete,
  Request,
  UseGuards,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateMyProfileDto } from './dto/update-my-profile-dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { AdminUpdateUserDt0 } from './dto/admin-update-user-dto';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { profileImageValidation } from 'src/common/validators/profile-image.validator';


const profilePictureStorage = diskStorage({
  destination: './uploads/profile-images',

filename: (req, file, callback) => {
  const extension = file.mimetype.split('/')[1];
  const uniqueName = `${randomUUID()}.${extension}`;

  callback(null, uniqueName);
},
});

@Controller('users')
export class UsersController {

    constructor(private usersService : UsersService){}



@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Get()
async getUsers(@Query('search') search?: string) {
  return this.usersService.getUsers(search);
}


@UseGuards(JwtAuthGuard)
@Get('me')
 async getMe(@Request() req) {
  const user = await this.usersService.getMe(req.user.sub)

  return user
 }

@UseGuards(JwtAuthGuard)
@Patch('me')
async updateMyProfile(
  @Request() req,
  @Body() dto: UpdateMyProfileDto,
) {
  return this.usersService.updateMyProfile(
    req.user.sub,
    dto,
  );
}


@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Patch(':id/role')
  async adminUserUpdate(
    
    @Param('id', ParseIntPipe) id: number, 
    
    @Body() dto: AdminUpdateUserDt0,  
  ) {
    return this.usersService.adminUserUpdate(id, dto);
  }

// Profile picture

@UseGuards(JwtAuthGuard)
@Patch('me/profile-picture')
@UseInterceptors(
  FileInterceptor('profileImage', {
    storage: profilePictureStorage,
    limits: {
      fileSize: 2 * 1024 * 1024,
    },
  }),
)
async uploadProfilePicture(
@Request() req, 
@UploadedFile(profileImageValidation())
file: Express.Multer.File) {

  return this.usersService.updateProfilePicture(
  req.user.sub,
  `/uploads/profile-images/${file.filename}`,
);
}



@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
  @Delete(':id')
  async deleteUserByAdmin(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipe transforms route string (e.g. "/users/5") into the number 5
    return this.usersService.deleteUserByAdmin(id);
  }
}
