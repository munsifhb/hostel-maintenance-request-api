export function validateEnvironment(config: Record<string, unknown>) {

    const jwtSecret = config.JWT_SECRET
    const port = Number(config.PORT)
    const nodeEnv = config.NODE_ENV
    const dbUrl = config.DATABASE_URL
    const directUrl = config.DIRECT_URL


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
    return {
      ...config,
      PORT : port,
    }
  }
