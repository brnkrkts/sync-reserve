// types/auth.d.ts

// Extends the default nuxt-auth-utils types to include project-specific user fields.
declare module '#auth-utils' {
  interface User {
    // Fields serialized into the session and accessible via useUserSession() on the client.
    name: string
    email: string
  }

  interface UserSession {
    // Extend this interface to add session-level metadata (e.g. loggedInAt, ipAddress) if needed.
    user: User
  }
}

// Required for TypeScript to treat this file as a module.
export {}