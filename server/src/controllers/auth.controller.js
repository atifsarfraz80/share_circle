import * as authService from '../../../meow/src/services/auth.service.js';

export async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}
