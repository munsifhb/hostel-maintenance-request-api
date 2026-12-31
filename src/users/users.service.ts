import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { Prisma } from 'generated/prisma/client';
import { CreateUserDto } from './dto/create-user-dto';
import { UpdateMyProfileDto } from './dto/update-my-profile-dto';
import { AdminUpdateUserDt0 } from './dto/admin-update-user-dto';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { EmailService } from 'src/email/email.service';
import { randomBytes, createHash } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { ResetPasswordDto } from 'src/auth/dto/reset-password.dto';


  const userSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  phone: true,
  role: true,
  profileImage: true,
};

@Injectable()
export class UsersService {

  private generateToken() {
  const token = randomBytes(32).toString('hex');

  const hashedToken = createHash('sha256')
    .update(token)
    .digest('hex');

  return { token, hashedToken };
}

  

    constructor(
        private prisma: PrismaService,
        private readonly emailService : EmailService,
        private configService : ConfigService
      ) {}


    //   get All users

    

   async getUsers(search?: string) {

    if (search) {
      return this.prisma.user.findMany({
      where: {
      OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      ],
      },
      select: userSelect,
          })
        }else {
  return this.prisma.user.findMany({
    select: userSelect,
  });
}
}


// get me

async getMe(id: number) {
    const user = await this.prisma.user.findUnique({
      where : {
        id: id,
      },
      select: userSelect,

    });

    if (!user) {
        throw new NotFoundException('User not found');
    }

    return user
}



    //   create user


async createUser(user: CreateUserDto) {
  const newUser = await this.prisma.user.create({
    data: {
      ...user,
    },
  });

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  const { token, hashedToken } =
  this.generateToken();

  await this.prisma.user.update({
  where: {
    id: newUser.id,
  },
  data: {
    emailVerificationToken: hashedToken,
    emailVerificationTokenExpires: expiresAt,
  },
});

const appUrl = this.configService
  .getOrThrow<string>('APP_URL')
  .replace(/\/$/, '');

const verificationUrl = `${appUrl}/auth/verify-email?token=${token}`;

// Verification message delivery

try {
  await this.emailService.sendEmail(
    newUser.email,
    'Verify Your Email Address',
    `Hello ${newUser.name},

Please verify your email address by clicking the link below:

${verificationUrl}

This link expires in 30 minutes.`,
  );
} catch (error) {
  console.error('Failed to send verification email:', error);
}



  return newUser;
}


    // EditUser

async updateMyProfile(
  userId: number,
  dto: UpdateMyProfileDto,
) {
  try {

    
    return await this.prisma.user.update({
      where: {
        // authenticated user's ID
        id : userId,
      },
      data: dto,
      select: userSelect,
    });
  } catch (error) {
    // Handle P2025 and P2002

    if (
  error instanceof Prisma.PrismaClientKnownRequestError
) {
  if (error.code === 'P2025') {
    throw new NotFoundException('User not found');
  }

  if (error.code === 'P2002') {
    throw new ConflictException(
      'Username or email already exists',
    );
  }
}
throw error;
  }
}

// Edit user by Admin only

    async adminUserUpdate(
        id: number,
        dto : AdminUpdateUserDt0
    ){

        try{
        const updateUser = await this.prisma.user.update({
            where : {
                id : id
            },
            data : dto,
            select : userSelect
        })

        return updateUser
    }catch (error) {
          if (
  error instanceof Prisma.PrismaClientKnownRequestError){
        if (error.code === 'P2025') {
            throw new NotFoundException(`User with id number${id} is not found`)
        }

        throw error
    }
  }

    }

    async updateProfilePicture(userId: number, filePath: string) {

     const user = await this.prisma.user.findUnique({
  where: { id: userId },
  select: { profileImage: true },
}); 
     
  const updatedUser = await this.prisma.user.update({
  where: { id: userId },
  data: { profileImage: filePath },
  select: userSelect,
});

  if (
    user?.profileImage &&
  user.profileImage !== filePath &&
  user.profileImage.startsWith('/uploads/profile-images/')
  ) {
  const oldImageName = user.profileImage.split('/').pop();
  

if (oldImageName) {
  const oldImagePath = join(
    process.cwd(),
    'uploads',
    'profile-images',
    oldImageName,
  );

  try {
    await unlink(oldImagePath);
  } catch (error) {
    console.error('Failed to delete old profile picture:', error);
  }
}


}

return updatedUser

  
}


    // delete User
      async deleteUserByAdmin(id: number) {
    try {
      // Prisma deletes the record from PostgreSQL using the integer ID
      const removeUser = await this.prisma.user.delete({
        where: { id: id },
        select : userSelect,
      });

      // Returning a success message or the deleted record profile
      return {
        message: `User with ID ${id} successfully deleted`,
        removeUser,
      };
    } catch (error) {
      // Prisma throws code 'P2025' if the user doesn't exist in the database
          if (
  error instanceof Prisma.PrismaClientKnownRequestError){
      if (error.code === 'P2025') {
        throw new NotFoundException(`User with ID ${id} does not exist.`);
      }
      throw error;
    }
  }
  }


  async findByUsername(username: string) {
  return this.prisma.user.findUnique({
    where: { username },
  });
}

async findByEmail(email: string) {
  return this.prisma.user.findUnique({
    where: { email },
  });
}

async findByEmailVerificationToken(token: string) {
  return this.prisma.user.findFirst({
    where: {
      emailVerificationToken: token,
    },
  });
}


async verifyUserEmail(userId: number, hashedToken: string) {
  return this.prisma.user.updateMany({
    where: {
      id: userId,
      emailVerificationToken: hashedToken,
      emailVerificationTokenExpires: {
        gt: new Date(),
      },
    },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationTokenExpires: null,
    },
  });
}




async createEmailVerificationToken(
  userId: number,
): Promise<string> {

  const { token, hashedToken } =
  this.generateToken();

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await this.prisma.user.update({
  where: {
    id: userId,
  },
  data: {
    emailVerificationToken: hashedToken,
    emailVerificationTokenExpires: expiresAt,
  },
});

return token;
}


async createPasswordResetToken(userId: number) {

  const { token, hashedToken } =
  this.generateToken();

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await this.prisma.user.update({
  where: {
    id: userId,
  },
  data: {
    passwordResetToken: hashedToken,
    passwordResetTokenExpires: expiresAt,
  },
});

return token;
}


async findByPasswordResetToken(token: string) {
  return this.prisma.user.findFirst({
    where: {
      passwordResetToken: token,
    },
  });
}

async resetPassword(
  userId: number,
  hashedPassword: string,
  hashedToken: string,
  ) {

  return this.prisma.user.updateMany({
    where : {
      id: userId,
      passwordResetToken : hashedToken,
      passwordResetTokenExpires: {
        gt: new Date(),
      },
    },
    data : {
      password : hashedPassword,
      passwordResetToken : null,
      passwordResetTokenExpires : null
    }
    
  })

}
}





