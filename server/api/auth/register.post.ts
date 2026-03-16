import { User } from "~/server/models/User";
import bcrypt from "bcrypt";
import dbConnect from "~/server/utils/db";
import { registerSchema } from "~/server/utils/validation";
import { z } from "zod";

// Handles new user registration with validation, password hashing, and auto-login on success.
export default defineEventHandler(async (event) => {
  await dbConnect();

  const body = await readBody(event);

  try {
    // parseAsync is required because registerSchema includes an async MX record check.
    // Zod also handles trimming and lowercasing the email here.
    const validatedData = await registerSchema.parseAsync(body);
    const { name, email, password } = validatedData;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.warn(`[Auth] Registration blocked: email already in use — ${email}`);
      throw createError({
        statusCode: 400,
        message: "This email address is already registered. Please sign in instead.",
      });
    }

    // Never store plain-text passwords — 10 salt rounds is the standard bcrypt recommendation.
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Auto-login after registration to avoid redirecting the user back to the login page.
    await setUserSession(event, {
      user: { name: newUser.name, email: newUser.email },
    });

    console.log(`[Auth] New user registered: ${name} (${email})`);

    return {
      success: true,
      message: "Your account has been created. Redirecting you now."
    };

  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: error.issues[0]?.message ?? "Invalid registration payload.",
      });
    }

    throw error;
  }
});