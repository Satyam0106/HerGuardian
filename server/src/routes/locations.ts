import { Router } from 'express';
import { updateLocation } from '../controllers/locationController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', updateLocation);

export default router;
