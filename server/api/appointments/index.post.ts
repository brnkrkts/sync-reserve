import { Appointment } from "~/server/models/Appointment";
import dbConnect from "~/server/utils/db";
import { appointmentBodySchema } from "~/server/utils/validation";
import { z } from "zod";

// Reserves a time slot, enforces booking rules, and broadcasts the update to all connected clients.
export default defineEventHandler(async (event) => {
  await dbConnect();

  const { user } = await getUserSession(event);
  if (!user) {
    throw createError({
      statusCode: 401,
      message: "You must be signed in to book an appointment.",
    });
  }

  const body = await readBody(event);

  let date, time;
  try {
    const validatedData = appointmentBodySchema.parse(body);
    date = validatedData.date;
    time = validatedData.time;
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: error.issues[0]?.message ?? "Invalid appointment payload.",
      });
    }
    throw error;
  }

  // Block duplicate bookings at the application layer before touching the database.
  const existingAppointment = await Appointment.findOne({ email: user.email });
  if (existingAppointment) {
    console.warn(`[Appointment] Duplicate booking attempt blocked: ${user.email}`);
    throw createError({
      statusCode: 400,
      message: "You already have an active appointment. Please cancel it before booking a new one.",
    });
  }

  let slotDoc;
  try {
    // Atomic upsert ensures only one user can claim a slot, even under concurrent requests.
    slotDoc = await Appointment.findOneAndUpdate(
      { date, time },
      {
        $setOnInsert: {
          name: user.name,
          email: user.email,
          date,
          time,
          status: "pending",
        },
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (err: any) {
    // MongoDB error 11000 indicates a unique constraint violation from a concurrent write.
    if (err.code === 11000) {
      console.warn(`[Conflict] Race condition hit for slot: ${date} ${time}`);
      throw createError({
        statusCode: 409,
        message: "This time slot was just taken by another user. Please select a different time.",
      });
    }
    throw err;
  }

  // Even if the upsert succeeded, verify ownership — a lost race returns the winning document.
  if (slotDoc.email !== user.email) {
    throw createError({
      statusCode: 409,
      message: "This time slot is no longer available. Please choose another.",
    });
  }

  // Guard against multi-tab bypasses: if more than one record exists for this user, roll back.
  const userAppts = await Appointment.find({ email: user.email });
  if (userAppts.length > 1) {
    await Appointment.deleteOne({ _id: slotDoc._id });
    console.error(`[Security] Multi-request bypass detected for ${user.email}`);
    throw createError({
      statusCode: 400,
      message: "Invalid request: concurrent booking attempt was rejected.",
    });
  }

  console.log(`[Appointment] Slot confirmed: ${user.email} -> ${date} ${time}`);

  // Broadcast to all clients so the slot flips to booked and any soft-locks are cleared.
  // @ts-ignore
  if (globalThis.$io) {
    // @ts-ignore
    globalThis.$io.emit("appointment-booked", { date, time });
    // @ts-ignore
    globalThis.$io.emit("time-cleared", { date, time });
  }

  return {
    success: true,
    appointment: slotDoc,
    message: "Your appointment has been successfully confirmed.",
  };
});