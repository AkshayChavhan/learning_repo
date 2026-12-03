// src/schemas/userSchema.js
import { z } from "zod";

// One schema = validation rules + error messages, in one place
export const userSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.email("Enter a valid email"),
  age: z.coerce.number().int().min(18, "Must be 18 or older"), // form values are strings → coerce
});
