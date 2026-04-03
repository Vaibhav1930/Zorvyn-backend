import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { StatusCodes } from 'http-status-codes';

export const validate = (schema: ZodTypeAny) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Validation failed',
      errors: result.error.flatten(),
    });
  }

  req.body = result.data.body;
  req.params = result.data.params;
  req.query = result.data.query;
  next();
};
