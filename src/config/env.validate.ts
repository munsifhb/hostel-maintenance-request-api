export function validateEnvironment(config: Record<string, unknown>) {

    const jwtSecret = config.JWT_SECRET
    const port = Number(config.PORT)
    const nodeEnv = config.NODE_ENV
    const dbUrl = config.DATABASE_URL
    const directUrl = config.DIRECT_URL
    const smtpHost = config.SMTP_HOST;
    const smtpPort = Number(config.SMTP_PORT);
    const smtpUser = config.SMTP_USER;
    const smtpPassword = config.SMTP_PASSWORD;
    const emailFrom = config.EMAIL_FROM;


    if (typeof jwtSecret !== 'string' || !jwtSecret.trim()) {
      throw new Error('JWT_SECRET must exist.');
    }

    if (typeof dbUrl !== 'string' || !dbUrl.trim()) {
      throw new Error("DATABASE_URL must exist.")
    }

    if (typeof directUrl !== 'string' || !directUrl.trim()) {
      throw new Error("DIRECT_URL must exist.")
    }

    if (Number.isNaN(port)) {
      throw new Error('PORT must be a valid number.');
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("PORT must be a valid port number")
    }

    if (
        nodeEnv !== "development" &&
        nodeEnv !== "test" &&
        nodeEnv !== "production"
   ) {
     throw new Error("NODE_ENV value is not accepted.");
   }

   if (typeof smtpHost !== 'string' || !smtpHost.trim()) {
  throw new Error('SMTP_HOST must exist.');
}

if (Number.isNaN(smtpPort) || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error('SMTP_PORT must be a valid port number.');
}

if (typeof smtpUser !== 'string' || !smtpUser.trim()) {
  throw new Error('SMTP_USER must exist.');
}

if (typeof smtpPassword !== 'string' || !smtpPassword.trim()) {
  throw new Error('SMTP_PASSWORD must exist.');
}

if (typeof emailFrom !== 'string' || !emailFrom.trim()) {
  throw new Error('EMAIL_FROM must exist.');
} 


return {
  ...config,
  PORT: port,
  SMTP_PORT: smtpPort,
};
  }
