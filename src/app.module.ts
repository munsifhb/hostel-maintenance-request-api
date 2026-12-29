import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from 'prisma/prisma.module';
import { HostelModule } from './hostel/hostel.module';
import { MaintanancerequestModule } from './maintanancerequest/maintanancerequest.module';
import { AuthModule } from './auth/auth.module';
import { validateEnvironment } from './config/env.validate';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { EmailModule } from './email/email.module';



@Module({
  imports: [
  ConfigModule.forRoot({
  isGlobal: true,
  validate : validateEnvironment,
  }),
  ServeStaticModule.forRoot({
  rootPath: join(process.cwd(), 'uploads'),
  serveRoot: '/uploads',
}),
  UsersModule,
  PrismaModule,
  HostelModule,
  MaintanancerequestModule,
  AuthModule,
  EmailModule,
],
  controllers: [AppController],
  providers: [AppService],

})
export class AppModule {}
