import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { apiResponse } from '../../utils/api-response';
import { userService } from './user.service';

export const userController = {
  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.createUser(req.body);
      return res.status(StatusCodes.CREATED).json(apiResponse('User created successfully', user));
    } catch (error) {
      next(error);
    }
  },

  async listUsers(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.listUsers();
      return res.status(StatusCodes.OK).json(apiResponse('Users fetched successfully', users));
    } catch (error) {
      next(error);
    }
  },

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getUserById(req.params.id);
      return res.status(StatusCodes.OK).json(apiResponse('User fetched successfully', user));
    } catch (error) {
      next(error);
    }
  },

  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      return res.status(StatusCodes.OK).json(apiResponse('User updated successfully', user));
    } catch (error) {
      next(error);
    }
  },
};
