import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Client } from 'node-mailjet';
import type { Client as MailjetClient } from 'node-mailjet';

@Injectable()
export class EmailService implements OnModuleInit {
  private transporter?: nodemailer.Transporter;
private mailjet?: MailjetClient;

  

  constructor(private configService: ConfigService) {
  const nodeEnv = this.configService.get<string>('NODE_ENV');

  if (nodeEnv === 'development') {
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
  } else if (nodeEnv === 'production') {
    this.mailjet = Client.apiConnect(
  this.configService.getOrThrow<string>('MAILJET_API_KEY'),
  this.configService.getOrThrow<string>('MAILJET_SECRET_KEY'),
);
  }
}

async verifyConnection() {
  if (!this.transporter) {
    return false;
  }

  return this.transporter.verify();
}

async onModuleInit() {
  if (!this.transporter) {
    return;
  }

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
  if (this.transporter) {
    return this.transporter.sendMail({
      from: this.configService.get<string>('EMAIL_FROM'),
      to,
      subject,
      text,
    });
  }

  if (this.mailjet) {
    return this.mailjet
      .post('send', { version: 'v3.1' })
      .request({
        Messages: [
          {
            From: {
              Email: this.configService.getOrThrow<string>(
                'MAILJET_FROM_EMAIL',
              ),
              Name: this.configService.getOrThrow<string>(
                'MAILJET_FROM_NAME',
              ),
            },
            To: [{ Email: to }],
            Subject: subject,
            TextPart: text,
          },
        ],
      });
  }

  throw new Error('No email provider has been configured.');
}
}