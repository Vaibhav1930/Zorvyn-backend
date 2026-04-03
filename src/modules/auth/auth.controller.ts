import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { authService } from './auth.service';
import { apiResponse } from '../../utils/api-response';

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body.email, req.body.password);
      return res.status(StatusCodes.OK).json(apiResponse('Login successful', result));
    } catch (error) {
      next(error);
    }
  },
};
