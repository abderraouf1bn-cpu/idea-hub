import { z } from "zod";

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must have at least 2 characters").max(100, "Full name is too long"),
    username: z
      .string()
      .trim()
      .min(3, "Username must have at least 3 characters")
      .max(30, "Username is too long")
      .regex(/^[a-zA-Z0-9_]+$/, "Username can contain letters, digits and _ only"),
    email: z.string().trim().toLowerCase().email("Invalid email").max(255),
    password: z.string().min(8, "Password must have at least 8 characters").max(100, "Password is too long"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const CATEGORIES = ["Project", "Event", "Workshop", "Improvement", "Other"] as const;

export const ideaSchema = z.object({
  title: z.string().trim().min(3, "Title must have at least 3 characters").max(150, "Title is too long"),
  description: z.string().trim().min(10, "Description must have at least 10 characters").max(5000, "Description is too long"),
  category: z.enum(CATEGORIES, { message: "Choose a valid category" }),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must have at least 2 characters").max(100, "Full name is too long"),
  username: z
    .string()
    .trim()
    .min(3, "Username must have at least 3 characters")
    .max(30, "Username is too long")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can contain letters, digits and _ only"),
  bio: z.string().trim().max(500, "Bio must be under 500 characters"),
});
