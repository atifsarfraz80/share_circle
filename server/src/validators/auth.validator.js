import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email address');

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters'),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  joinCode: z
    .string()
    .trim()
    .min(1, 'Join code is required')
    .transform((value) => value.toUpperCase()),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});
