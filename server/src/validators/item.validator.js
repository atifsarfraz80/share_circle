import { z } from 'zod';
import { ItemCategory, ItemCondition, FeeType } from '@prisma/client';

export const categories = Object.values(ItemCategory);

const imageUrl = z
  .string()
  .trim()
  .url('Image must be a valid URL')
  .refine((value) => value.startsWith('https://'), 'Image URL must start with https://');

// Every field an item can have. Create makes some required, update makes all optional.
const itemFields = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be at most 100 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be at most 1000 characters'),
  category: z.enum(categories, { error: 'Choose a valid category' }),
  condition: z.enum(Object.values(ItemCondition), { error: 'Choose a valid condition' }),
  imageUrl: imageUrl.nullable(),
  feeType: z.enum(Object.values(FeeType), { error: 'Fee type must be FREE or PAID' }),
  feePerDay: z
    .number({ error: 'Fee must be a number' })
    .int('Fee must be a whole number')
    .min(0, 'Fee cannot be negative')
    .max(100000, 'Fee is too high'),
});

export const createItemSchema = itemFields
  .required({ title: true, description: true, category: true })
  .partial({ condition: true, imageUrl: true, feeType: true, feePerDay: true })
  .superRefine((data, ctx) => {
    if (data.feeType === 'PAID' && !(data.feePerDay > 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['feePerDay'],
        message: 'Fee per day must be above 0 for paid items',
      });
    }
  });

export const updateItemSchema = itemFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');

// Query string for GET /api/items. Both filters are optional.
export const listQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(categories, { error: 'Unknown category' }).optional(),
});
