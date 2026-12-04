import { getSafeUserById } from '../../../meow/src/services/auth.service.js';

export async function getMe(req, res, next) {
  try {
    const user = await getSafeUserById(req.user.id);
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}
