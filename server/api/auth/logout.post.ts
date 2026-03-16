// Terminates the current user session and clears the client-side session cookie.
export default defineEventHandler(async (event) => {
  await clearUserSession(event)

  console.log(`[Auth] Session terminated.`);

  return {
    success: true,
    message: 'You have been successfully signed out.'
  }
})