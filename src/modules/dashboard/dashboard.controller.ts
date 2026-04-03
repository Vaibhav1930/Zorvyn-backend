import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { dashboardService } from './dashboard.service';
import { apiResponse } from '../../utils/api-response';

export const dashboardController = {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const data = await dashboardService.getSummary(startDate, endDate);
      return res.status(StatusCodes.OK).json(apiResponse('Dashboard summary fetched successfully', data));
    } catch (error) {
      next(error);
    }
  },

  async getCategoryBreakdown(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const data = await dashboardService.getCategoryBreakdown(startDate, endDate);
      return res.status(StatusCodes.OK).json(apiResponse('Category breakdown fetched successfully', data));
    } catch (error) {
      next(error);
    }
  },

  async getRecentActivity(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getRecentActivity();
      return res.status(StatusCodes.OK).json(apiResponse('Recent activity fetched successfully', data));
    } catch (error) {
      next(error);
    }
  },

  async getMonthlyTrends(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const data = await dashboardService.getMonthlyTrends(startDate, endDate);
      return res.status(StatusCodes.OK).json(apiResponse('Monthly trends fetched successfully', data));
    } catch (error) {
      next(error);
    }
  },
};
