const crypto = require('crypto');
const ApiError = require('../utils/ApiError');

function digest(value) {
  return crypto.createHash('sha256').update(value).digest();
}

/**
 * Requires `Authorization: Bearer <API_TOKEN>` on every request.
 * Fails closed when API_TOKEN is not configured.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function requireAuth(req, res, next) {
  const expected = process.env.API_TOKEN;
  if (!expected) {
    return next(new ApiError(503, 'Authentication is not configured'));
  }

  const header = req.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match || !crypto.timingSafeEqual(digest(match[1].trim()), digest(expected))) {
    res.set('WWW-Authenticate', 'Bearer');
    return next(new ApiError(401, 'Unauthorized'));
  }

  next();
}

module.exports = requireAuth;
