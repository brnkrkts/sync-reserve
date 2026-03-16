import { Appointment } from '~/server/models/Appointment'
import dbConnect from '~/server/utils/db'

// Returns the authenticated user's active appointment, used to hydrate the booking badge on the client.
export default defineEventHandler(async (event) => {
  await dbConnect()

  const { user } = await getUserSession(event)
  if (!user) return null

  const appointment = await Appointment.findOne({ email: user.email })
  if (!appointment) return null

  // Return only the fields the client needs to avoid over-fetching.
  return {
    date: appointment.date,
    time: appointment.time
  }
})