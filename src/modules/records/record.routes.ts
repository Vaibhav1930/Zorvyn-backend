import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/authorize.middleware';
import { validate } from '../../middleware/validate.middleware';
import { recordController } from './record.controller';
import { createRecordSchema, listRecordsSchema, recordIdParamSchema, updateRecordSchema } from './record.schema';

const router = Router();

router.use(authenticate);
router.get('/', validate(listRecordsSchema), authorize('VIEWER', 'ANALYST', 'ADMIN'), recordController.listRecords);
router.get('/:id', validate(recordIdParamSchema), authorize('VIEWER', 'ANALYST', 'ADMIN'), recordController.getRecordById);
router.post('/', validate(createRecordSchema), authorize('ADMIN'), recordController.createRecord);
router.patch('/:id', validate(updateRecordSchema), authorize('ADMIN'), recordController.updateRecord);
router.delete('/:id', validate(recordIdParamSchema), authorize('ADMIN'), recordController.deleteRecord);

export default router;
