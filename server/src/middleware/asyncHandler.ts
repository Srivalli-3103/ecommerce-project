import { NextFunction, RequestHandler, Response } from 'express';

// Lets async route handlers send errors to the central error handler
export const asyncHandler =
  (fn: (req: any, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
