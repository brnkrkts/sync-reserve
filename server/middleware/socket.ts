import { Server } from "socket.io";

/**
 * Socket.io middleware for the Nitro server layer.
 * Uses a singleton pattern to expose a single $io instance across all API routes.
 */

let io: Server;

export default defineEventHandler((event) => {
  // @ts-ignore
  if (!globalThis.$io) {
    // @ts-ignore
    const httpServer = event.node.res.socket?.server;

    if (httpServer && !httpServer.io) {
      io = new Server(httpServer, {
        path: "/socket.io",
        cors: {
          origin: "*", // Restrict to specific domains in production.
          methods: ["GET", "POST"]
        }
      });

      // Attach to globalThis so Nitro API routes can emit events via globalThis.$io.
      // @ts-ignore
      globalThis.$io = io;
      httpServer.io = io;

      io.on("connection", (socket) => {
        console.log(`[Socket] Client connected: ${socket.id}`);

        // Broadcast a soft-lock to other clients when a slot is being previewed.
        socket.on("time-selected", (data) => {
          socket.data.selectedTime = data; // Cache for auto-release on disconnect.
          socket.broadcast.emit("time-selected", data);
        });

        // Release the soft-lock when the client deselects or completes the booking.
        socket.on("time-cleared", (data) => {
          socket.data.selectedTime = null;
          socket.broadcast.emit("time-cleared", data);
        });

        // Auto-release any held lock if the client disconnects without completing the booking.
        socket.on("disconnect", () => {
          if (socket.data.selectedTime) {
            console.log(`[Socket] Auto-releasing lock for disconnected client: ${socket.id}`);
            socket.broadcast.emit("time-cleared", socket.data.selectedTime);
          }
          console.log(`[Socket] Client disconnected: ${socket.id}`);
        });
      });

      console.log("[Socket] Engine initialized.");
    }
  }
});