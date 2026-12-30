import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';

export function getHealth(_req, res) {
  const database = getDbStatus();
  const isHealthy = database.state === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    service: 'funded-spark-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      state: database.state,
      name: database.name,
    },
  });
}
