import { Router } from 'express';
import { triggerAlert, resolveAlert } from '../controllers/alertController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.post('/trigger', triggerAlert);
router.patch('/:id/resolve', resolveAlert);

export default router;
