import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/authorize.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createUserSchema, updateUserSchema, userIdParamSchema } from './user.schema';

const router = Router();

router.use(authenticate, authorize('ADMIN'));
router.post('/', validate(createUserSchema), userController.createUser);
router.get('/', userController.listUsers);
router.get('/:id', validate(userIdParamSchema), userController.getUserById);
router.patch('/:id', validate(updateUserSchema), userController.updateUser);

export default router;
