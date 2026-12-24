import dns from 'node:dns';
import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });
const dnsSetting = process.env.MONGODB_DNS_SERVERS?.trim();
if (dnsSetting) {
  const servers = dnsSetting.split(',').map(address => address.trim());
  if (servers.some(address => !isIP(address))) {
    throw new Error('MONGODB_DNS_SERVERS must contain comma-separated IP addresses');
  }
  dns.setServers(servers);
}

const { app } = await import('./app.js');
const { connectDatabase } = await import('./db/connect.js');
const { env } = await import('./config/env.js');

try {
  await connectDatabase();
  app.listen(env.PORT, () => console.info(`CareerPilot API listening on ${env.PORT}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exitCode = 1;
}
