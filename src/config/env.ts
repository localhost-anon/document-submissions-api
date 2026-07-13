import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT || 3000,
};