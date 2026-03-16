import { Appointment } from "~/server/models/Appointment";
import dbConnect from "~/server/utils/db";
import { z } from "zod";

// Validates the date query parameter format before hitting the database.
const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format — expected YYYY-MM-DD"),
});

export default defineEventHandler(async (event) => {
  await dbConnect();

  const query = getQuery(event);

  try {
    const { date } = querySchema.parse(query);

    // .select("time -_id") reduces network payload to only the required field.
    // .lean() returns a plain JS object instead of a Mongoose document, lowering memory overhead.
    const appointments = await Appointment
      .find({ date })
      .select("time -_id")
      .lean<{ time: string }[]>();

    return appointments.map((app) => app.time);

  } catch {
    // Return an empty array on validation failure to avoid breaking the time slot grid.
    return [];
  }
});