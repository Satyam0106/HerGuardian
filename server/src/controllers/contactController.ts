import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { prisma } from '../../server';

export const getContacts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: req.user?.userId },
    });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

export const addContact = async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, phoneNumber } = req.body;
  
  try {
    const contact = await prisma.emergencyContact.create({
      data: {
        userId: req.user!.userId,
        name,
        phoneNumber,
      },
    });
    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add contact' });
  }
};

export const deleteContact = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    await prisma.emergencyContact.delete({
      where: { id: id as string, userId: req.user?.userId },
    });
    res.status(200).json({ message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};
