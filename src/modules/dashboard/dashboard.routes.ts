import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/authorize.middleware';
import { validate } from '../../middleware/validate.middleware';
import { dashboardController } from './dashboard.controller';
import { trendQuerySchema } from './dashboard.schema';

const router = Router();

router.use(authenticate, authorize('VIEWER', 'ANALYST', 'ADMIN'));
router.get('/summary', validate(trendQuerySchema), dashboardController.getSummary);
router.get('/category-breakdown', validate(trendQuerySchema), dashboardController.getCategoryBreakdown);
router.get('/recent-activity', dashboardController.getRecentActivity);
router.get('/trends', validate(trendQuerySchema), dashboardController.getMonthlyTrends);

export default router;
