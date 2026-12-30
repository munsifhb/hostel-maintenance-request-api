export function validateEnvironment(config: Record<string, unknown>) {

    const jwtSecret = config.JWT_SECRET
    const port = Number(config.PORT)
    const nodeEnv = config.NODE_ENV
    const dbUrl = config.DATABASE_URL
    const directUrl = config.DIRECT_URL
    // const smtpHost = config.SMTP_HOST;
    // const smtpPort = Number(config.SMTP_PORT);
    // const smtpUser = config.SMTP_USER;
    // const smtpPassword = config.SMTP_PASSWORD;
    // const emailFrom = config.EMAIL_FROM;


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

if (nodeEnv === 'development') {
  const smtpHost = config.SMTP_HOST;
  const smtpPort = Number(config.SMTP_PORT);
  const smtpUser = config.SMTP_USER;
  const smtpPassword = config.SMTP_PASSWORD;
  const emailFrom = config.EMAIL_FROM;
  const appUrl = config.APP_URL;

  if (typeof smtpHost !== 'string' || !smtpHost.trim()) {
    throw new Error('SMTP_HOST must exist.');
  }

  if (typeof appUrl !== 'string' || !appUrl.trim()) {
  throw new Error('APP_URL must exist.');
}

  if (
    Number.isNaN(smtpPort) ||
    !Number.isInteger(smtpPort) ||
    smtpPort < 1 ||
    smtpPort > 65535
  ) {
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
}

if (nodeEnv === 'production') {
  const apiKey = config.MAILJET_API_KEY;
  const secretKey = config.MAILJET_SECRET_KEY;
  const fromEmail = config.MAILJET_FROM_EMAIL;
  const fromName = config.MAILJET_FROM_NAME;
  const appUrl = config.APP_URL;

  if (typeof apiKey !== 'string' || !apiKey.trim()) {
    throw new Error('MAILJET_API_KEY must exist.');
  }

  if (typeof secretKey !== 'string' || !secretKey.trim()) {
    throw new Error('MAILJET_SECRET_KEY must exist.');
  }

  if (typeof appUrl !== 'string' || !appUrl.trim()) {
  throw new Error('APP_URL must exist.');
}

  if (typeof fromEmail !== 'string' || !fromEmail.trim()) {
    throw new Error('MAILJET_FROM_EMAIL must exist.');
  }

  if (typeof fromName !== 'string' || !fromName.trim()) {
    throw new Error('MAILJET_FROM_NAME must exist.');
  }
}



return {
  ...config,
  PORT: port,
  ...(nodeEnv === 'development' ? { SMTP_PORT: Number(config.SMTP_PORT) } : {}),
};
  }
