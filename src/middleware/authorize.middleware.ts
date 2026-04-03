import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';

export const authorize = (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: 'Authentication required',
    });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(StatusCodes.FORBIDDEN).json({
      success: false,
      message: 'You do not have permission to perform this action',
    });
  }

  next();
};
