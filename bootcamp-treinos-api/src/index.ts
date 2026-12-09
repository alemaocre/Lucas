import "dotenv/config";

import { buildApp } from "./app.js";
import { env } from "./lib/env.js";

const app = await buildApp();

try {
  await app.listen({ port: env.PORT });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
