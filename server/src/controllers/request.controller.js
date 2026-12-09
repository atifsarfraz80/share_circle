import {
  createBorrowRequest,
  getMyRequests,
  getIncomingRequests,
  approveRequest,
  declineRequest,
  cancelRequest,
  collectRequest,
  returnRequest,
} from '../services/request.service.js';

// Create a new borrowing request.
export async function createRequest(req, res, next) {
  try {
    const result = await createBorrowRequest(req.user, req.body);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Get requests made by the logged-in user.
export async function getMyRequestsController(req, res, next) {
  try {
    const result = await getMyRequests(req.user);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Get requests received by the logged-in user.
export async function getIncomingRequestsController(req, res, next) {
  try {
    const result = await getIncomingRequests(req.user);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Approve a borrowing request.
export async function approveRequestController(req, res, next) {
  try {
    const result = await approveRequest(req.user, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Decline a borrowing request.
export async function declineRequestController(req, res, next) {
  try {
    const result = await declineRequest(req.user, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Cancel a borrowing request.
export async function cancelRequestController(req, res, next) {
  try {
    const result = await cancelRequest(req.user, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Mark a request as collected.
export async function collectRequestController(req, res, next) {
  try {
    const result = await collectRequest(req.user, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

// Mark a request as returned.
export async function returnRequestController(req, res, next) {
  try {
    const result = await returnRequest(req.user, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}
