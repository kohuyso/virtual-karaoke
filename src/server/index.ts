import { createServerApp } from './app';
import { validateEnv } from '../shared/env';

const env = validateEnv();
const { httpServer } = createServerApp();

httpServer.listen(env.PORT, () => {
  console.log(`[VKW Realtime Engine] Dedicated Socket.IO Server running on port ${env.PORT}`);
  console.log(`[VKW Realtime Engine] Environment: ${env.NODE_ENV}`);
});

