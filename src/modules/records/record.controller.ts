import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { apiResponse } from '../../utils/api-response';
import { recordService } from './record.service';

export const recordController = {
  async createRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await recordService.createRecord(req.body, req.user!.id);
      return res.status(StatusCodes.CREATED).json(apiResponse('Record created successfully', record));
    } catch (error) {
      next(error);
    }
  },

  async listRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const records = await recordService.listRecords(req.query as any);
      return res.status(StatusCodes.OK).json(apiResponse('Records fetched successfully', records));
    } catch (error) {
      next(error);
    }
  },

  async getRecordById(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await recordService.getRecordById(req.params.id);
      return res.status(StatusCodes.OK).json(apiResponse('Record fetched successfully', record));
    } catch (error) {
      next(error);
    }
  },

  async updateRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await recordService.updateRecord(req.params.id, req.body, req.user!.id);
      return res.status(StatusCodes.OK).json(apiResponse('Record updated successfully', record));
    } catch (error) {
      next(error);
    }
  },

  async deleteRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await recordService.deleteRecord(req.params.id, req.user!.id);
      return res.status(StatusCodes.OK).json(apiResponse('Record deleted successfully', record));
    } catch (error) {
      next(error);
    }
  },
};
