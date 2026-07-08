import http from "http";
import { Server } from "socket.io";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { registerSocketHandlers } from "./sockets/index.js";

const startServer = async () => {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  registerSocketHandlers(io);

  server.listen(env.port, () => {
    console.log(`DevForge API running on http://localhost:${env.port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
