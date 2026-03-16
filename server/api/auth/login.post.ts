import { User } from "~/server/models/User";
import bcrypt from "bcrypt";
import dbConnect from "~/server/utils/db";
import { loginSchema } from "~/server/utils/validation";
import { z } from "zod";

// Validates credentials, compares the hashed password, and initializes a user session on success.
export default defineEventHandler(async (event) => {
  await dbConnect();

  const body = await readBody(event);

  try {
    // loginSchema normalizes the email (trim + toLowerCase) before validation.
    const { email, password } = loginSchema.parse(body);

    const user = await User.findOne({ email });

    // Generic 401 for both "not found" and "wrong password" to avoid leaking account existence.
    if (!user) {
      console.warn(`[Auth] Login failed: user not found — ${email}`);
      throw createError({
        statusCode: 401,
        message: "The credentials you entered do not match our records.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.warn(`[Auth] Login failed: password mismatch — ${email}`);
      throw createError({
        statusCode: 401,
        message: "The credentials you entered do not match our records.",
      });
    }

    await setUserSession(event, {
      user: { name: user.name, email: user.email },
    });

    console.log(`[Auth] Session started for ${email}`);

    return {
      success: true,
      message: "Login successful. Welcome back!"
    };

  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: error.issues[0]?.message ?? "Invalid login payload.",
      });
    }

    throw error;
  }
});