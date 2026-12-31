import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from 'src/users/users.service';
import { RegisterUserDto } from './dto/register-user-dto';
import { CreateUserDto } from 'src/users/dto/create-user-dto';
import { Role } from 'generated/prisma/enums';
import { LoginDto } from './dto/login-user-dto';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from 'generated/prisma/client';
import { EmailService } from 'src/email/email.service';
import { createHash } from 'crypto';
import { ConfigService } from '@nestjs/config';



@Injectable()
export class AuthService {
constructor(
  private usersService: UsersService,
  private jwtService: JwtService,
  private emailService : EmailService,
  private configService : ConfigService
) {}


async registerUser(user: RegisterUserDto) {
  const existingUsername = await this.usersService.findByUsername(user.username);

  if (existingUsername) {
    throw new ConflictException('Username already exists');
  }

  const existingEmail = await this.usersService.findByEmail(user.email);

  if (existingEmail) {
    throw new ConflictException('Email already exists');
  }

  const hashedPassword = await bcrypt.hash(user.password, 10);

  const newUser = {
    ...user,
    password: hashedPassword
  };

  try {
    const createdUser = await this.usersService.createUser(newUser);

const { password, ...userWithoutPassword } = createdUser;

return userWithoutPassword;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Username or email already exists');
    }

    throw error;
  }
}




async verifyEmail(token: string) {

  const hashedToken = createHash('sha256')
  .update(token)
  .digest('hex');

  const user = await this.usersService.findByEmailVerificationToken(
  hashedToken,
);

if (!user) {
  throw new NotFoundException('Invalid email verification token');
}

if (
  !user.emailVerificationTokenExpires ||
  user.emailVerificationTokenExpires < new Date()
) {
  throw new UnauthorizedException(
    'Email verification token has expired',
  );
}

const result = await this.usersService.verifyUserEmail(
  user.id,
  hashedToken,
);

if (result.count === 0) {
  throw new UnauthorizedException(
    'Invalid or expired email verification token',
  );
}


// Send Welcome message

try {
  await this.emailService.sendEmail(
    user.email,
    'Welcome to Hostel Manager',
    `Hello ${user.name},

Your email has been successfully verified. Welcome to Hostel Manager!`,
  );
} catch (error) {
  console.error('Failed to send welcome email:', error);
}


return {
  message: 'Email verified successfully. You can now log in.',
};

}


// Resend Email verificatio
async resendVerificationEmail(email: string) {

  const message = 'If an unverified account exists for this email, a verification link will be sent.';

  const user = await this.usersService.findByEmail(email);

  if (!user) {
  return message;
}

if (user.isEmailVerified) {
  return message;
}

const token =
  await this.usersService.createEmailVerificationToken(user.id);
  const appUrl = this.configService
  .getOrThrow<string>('APP_URL')
  .replace(/\/$/, '');

const verificationUrl = `${appUrl}/auth/verify-email?token=${token}`;

  try {
  await this.emailService.sendEmail(
    user.email,
    'Verify Your Email Address',
    `Hello ${user.name},

Please verify your email address by clicking the link below:

${verificationUrl}

This link expires in 30 minutes.`,
  );
} catch (error) {
  console.error('Failed to resend verification email:', error);
}

return message;

}



 async loginUser(user: LoginDto) {
  let foundUser;

  if (user.identifier.includes('@')) {
    foundUser = await this.usersService.findByEmail(
      user.identifier,
    );
  } else {
    foundUser = await this.usersService.findByUsername(
      user.identifier,
    );
  }


  if (!foundUser){
    throw new UnauthorizedException('Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(
  user.password,
  foundUser.password,
);

if (!isPasswordValid) {
  throw new UnauthorizedException('Invalid credentials');
}


if (!foundUser.isEmailVerified) {
  throw new ForbiddenException(
    'Please verify your email address before logging in',
  );
}

const payload = {
  sub: foundUser.id,
  username: foundUser.username,
  role: foundUser.role,
};

const accessToken = await this.jwtService.signAsync(payload);

return {
  accessToken,
  user: {
    id: foundUser.id,
    username: foundUser.username,
    email: foundUser.email,
    phone: foundUser.phone,
    role: foundUser.role,
  },
};
}

async forgotPassword(email: string) {

  const message = 'If an account exists for this email, a password reset link will be sent.';

  const user = await this.usersService.findByEmail(email);

  if (!user) {
  return message;
}

if (!user.isEmailVerified) {
  return message;
}

const token =
  await this.usersService.createPasswordResetToken(user.id);
  const appUrl = this.configService
  .getOrThrow<string>('APP_URL')
  .replace(/\/$/, '');

  const resetUrl = `${appUrl}/auth/forgot-password?token=${token}`;

  try {
  await this.emailService.sendEmail(
    user.email,
    'Password Reset',
    `Hello ${user.name},

Please reset your password by clicking the link below:

${resetUrl}

This link expires in 30 minutes.`,
  );
} catch (error) {
  console.error('Failed to send password reset email:', error);
}

return message;



}


async resetPassword(token: string, newPassword: string) {
  // 1. Hash the submitted token
  const hashedToken = createHash('sha256')
    .update(token)
    .digest('hex');

  // 2. Find the user using the hashed token
  const user =
    await this.usersService.findByPasswordResetToken(hashedToken);

  // 3. Reject invalid or expired tokens
  if (
    !user ||
    !user.passwordResetTokenExpires ||
    user.passwordResetTokenExpires <= new Date()
  ) {
    throw new BadRequestException('Invalid or expired reset token');
  }

  // 4. Hash the new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // 5. Update password and clear reset token
  const result = await this.usersService.resetPassword(
    user.id,
    hashedPassword,
    hashedToken,
  );

  // 6. Confirm the database update succeeded
  if (result.count === 0) {
    throw new BadRequestException('Invalid or expired reset token');
  }

  return {
    message: 'Password reset successfully',
  };
}
}
