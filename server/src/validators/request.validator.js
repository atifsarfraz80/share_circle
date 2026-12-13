import { z } from 'zod';

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  }, 'Enter a valid date');

export const createRequestSchema = z.object({
  itemId: z.number().int().positive('Item ID must be a positive integer'),
  startDate: dateString,
  endDate: dateString,
  message: z
    .string()
    .trim()
    .max(300, 'Message must be at most 300 characters')
    .optional(),
}).refine(
  (data) => data.endDate >= data.startDate,
  {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  },
);
