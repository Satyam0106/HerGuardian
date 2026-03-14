import { Router } from 'express';
import { getContacts, addContact, deleteContact } from '../controllers/contactController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getContacts);
router.post('/', addContact);
router.delete('/:id', deleteContact);

export default router;
