import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const COOKIE_NAME = 'imovies_token';

/**
 * Generates a signed JWT and attaches it as an HTTP-only cookie on the response.
 */
export const attachAuthCookie = (res, userId, role) => {
  const token = jwt.sign({ id: userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  const isProd = env.nodeEnv === 'production';

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });

  return token;
};

/**
 * Clears the authentication HTTP-only cookie on logout.
 */
export const clearAuthCookie = (res) => {
  const isProd = env.nodeEnv === 'production';
  res.cookie(COOKIE_NAME, '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });
};
