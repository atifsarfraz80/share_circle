import * as itemService from '../services/item.service.js';
import { listQuerySchema } from '../validators/item.validator.js';
import { HttpError } from '../middleware/error.js';

// Route params arrive as strings. Anything that is not a positive integer cannot exist.
function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Item not found');
  return id;
}

export async function list(req, res, next) {
  try {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      throw new HttpError(400, 'Validation failed', errors);
    }
    const items = await itemService.listItems(req.user, parsed.data);
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function listMine(req, res, next) {
  try {
    res.json({ data: await itemService.listMyItems(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    res.json({ data: await itemService.getItem(req.user, parseId(req)) });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    res.status(201).json({ data: await itemService.createItem(req.user, req.body) });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const item = await itemService.updateItem(req.user, parseId(req), req.body);
    res.json({ data: item });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    res.json({ data: await itemService.deactivateItem(req.user, parseId(req)) });
  } catch (err) {
    next(err);
  }
}
