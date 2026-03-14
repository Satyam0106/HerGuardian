import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { prisma } from '../../server';

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const { alertId, latitude, longitude } = req.body;
  const userId = req.user!.userId;

  try {
    // Verify the alert exists and belongs to the user
    const alert = await prisma.alert.findFirst({
      where: { id: alertId, userId, status: 'ACTIVE' },
    });

    if (!alert) {
      res.status(404).json({ error: 'Active alert not found' });
      return;
    }

    const location = await prisma.location.create({
      data: {
        alertId,
        latitude,
        longitude,
      },
    });

    console.log(`📍 [LIVE TRACKING] Alert ${alertId} updated coords: ${latitude}, ${longitude}`);

    res.status(201).json(location);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update location' });
  }
};
