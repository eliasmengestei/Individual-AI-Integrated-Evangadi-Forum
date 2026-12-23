import "dotenv/config";

const requiredVariables = ["DB_HOST", "DB_USER", "DB_NAME", "JWT_SECRET"];

export function validateEnvironment() {
  const missing = requiredVariables.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
}

export const env = {
  port: Number(process.env.PORT) || 5500,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
};

