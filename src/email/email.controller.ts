import { Controller, Get } from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('email')
export class EmailController {

    constructor(private emailService : EmailService) {}


    @Get('test')
async sendEmail() {
  return this.emailService.sendEmail(
    'balarabemunsif@gmail.com',
    'Testing Reusable Email Service',
    'Hello! Our reusable email service is working.',
  );
}
}
