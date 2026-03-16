import { Server } from 'socket.io';
import { Server as HTTPServer } from 'http';

declare global {
  // Attached to globalThis so all Nitro API routes can emit events via $io.
  // Singleton pattern prevents multiple instances from being created during HMR.
  var $io: Server;
}

// Extends the native HTTP Server interface to include the Socket.io instance.
declare module 'http' {
  interface Server {
    io?: Server;
  }
}

// Required for TypeScript to treat this file as a module.
export {};