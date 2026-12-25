import "dotenv/config";
import app from "./app.js";
import prisma from "./config/prisma.js";
import {
  startNotificationRetryWorker,
  stopNotificationRetryWorker,
} from "./modules/notifications/index.js";

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`BPK Innovation Conceptual API running on port ${PORT}`);
  startNotificationRetryWorker();
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  stopNotificationRetryWorker();
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } finally {
      process.exit(0);
    }
  });
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
