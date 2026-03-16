import { Appointment } from "~/server/models/Appointment";
import dbConnect from "~/server/utils/db";

// Cancels the authenticated user's appointment and broadcasts the freed slot in real time.
export default defineEventHandler(async (event) => {
  await dbConnect();

  // Only authenticated users can manage their own appointments.
  const { user } = await getUserSession(event);

  if (!user) {
    throw createError({
      statusCode: 401,
      message: "You must be signed in to perform this action."
    });
  }

  // Verify the record exists before attempting deletion.
  const appointment = await Appointment.findOne({ email: user.email });
  if (!appointment) {
    console.warn(`[Appointment] Cancellation failed: no active record found for ${user.email}`);
    throw createError({
      statusCode: 404,
      message: "No active appointment found to cancel."
    });
  }

  const { date, time } = appointment;

  await Appointment.deleteOne({ email: user.email });

  // Broadcast the freed slot so other connected clients update their grid immediately.
  // @ts-ignore
  if (globalThis.$io) {
    // @ts-ignore
    globalThis.$io.emit("appointment-cancelled", { date, time });
  }

  console.log(`[Appointment] Cancelled by ${user.email} — slot: ${date} ${time}`);

  return {
    success: true,
    message: "Your appointment has been successfully cancelled."
  };
});