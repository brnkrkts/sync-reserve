import { z } from 'zod';
import dns from 'node:dns/promises';

// Verifies that the email's domain has valid MX records,
// blocking disposable or non-existent addresses before they reach the database.
async function checkMxRecord(email: string): Promise<boolean> {
  try {
    const domain = email.split('@')[1];
    if (!domain) return false;

    const records = await dns.resolveMx(domain);
    return records && records.length > 0;
  } catch {
    return false;
  }
}

export const registerSchema = z.object({
  name: z.string()
    .min(2, "Full name must be at least 2 characters.")
    .trim(),

  email: z.string()
    .email("Please enter a valid email address.")
    .trim()
    .toLowerCase()
    .refine(async (email) => {
      // parseAsync is required at the call site due to this async refine.
      return await checkMxRecord(email);
    }, "The domain for this email address is invalid or unreachable."),

  password: z.string()
    .min(6, "Password must be at least 6 characters.")
});

export const loginSchema = z.object({
  email: z.string()
    .email("Please enter a valid email address.")
    .trim()
    .toLowerCase(),

  password: z.string()
    .min(1, "Password is required.")
});

// Strict format validation for appointment payloads to ensure data integrity.
export const appointmentBodySchema = z.object({
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Expected YYYY-MM-DD."),

  time: z.string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format. Expected HH:MM."),
});