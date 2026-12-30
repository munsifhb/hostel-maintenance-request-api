import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private transporter: nodemailer.Transporter;

  

  constructor(private configService: ConfigService) {

    console.log('SMTP HOST:', this.configService.get('SMTP_HOST'));
console.log('SMTP PORT:', this.configService.get('SMTP_PORT'));
console.log('SMTP USER:', this.configService.get('SMTP_USER'));
console.log(
  'SMTP PASSWORD LENGTH:',
  this.configService.get<string>('SMTP_PASSWORD')?.length,
);

    this.transporter = nodemailer.createTransport({
    host: this.configService.get<string>('SMTP_HOST'),
    port: this.configService.get<number>('SMTP_PORT'),
    secure: true,
    authMethod: 'LOGIN',
    auth: {
      user: this.configService.get<string>('SMTP_USER'),
      pass: this.configService.get<string>('SMTP_PASSWORD'),
    },
  });

  }

  async verifyConnection() {
  return this.transporter.verify();
}

async onModuleInit() {
  try {
    await this.verifyConnection();
    console.log('Email SMTP connection established successfully.');
  } catch (error) {
    console.error(
  'Email SMTP connection failed:',
  error instanceof Error ? error.message : error,
);
  }
}

//  Send Mail

async sendEmail(to: string, subject: string, text: string) {
  // Send an email using transporter.sendMail()

return this.transporter.sendMail({
  from: this.configService.get<string>('EMAIL_FROM'),
  to,
  subject,
  text,
});
}
}