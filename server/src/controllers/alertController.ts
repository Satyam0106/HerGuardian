import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { prisma } from '../../server';

export const triggerAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  const { latitude, longitude } = req.body;
  const userId = req.user!.userId;

  try {
    // Check if an ACTIVE alert already exists
    const activeAlert = await prisma.alert.findFirst({
      where: { userId, status: 'ACTIVE' },
    });

    if (activeAlert) {
      res.status(400).json({ error: 'An alert is already active', alertId: activeAlert.id });
      return;
    }

    const alert = await prisma.alert.create({
      data: {
        userId,
        status: 'ACTIVE',
        locations: {
          create: {
            latitude: latitude || 0,
            longitude: longitude || 0,
          },
        },
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { contacts: true },
    });

    // Mock sending SMS to contacts via Twilio
    console.log(`\n🚨 [MOCK SMS] 🚨`);
    console.log(`Sending SMS to ${user?.contacts.length} emergency contacts for user ${user?.fullName}`);
    console.log(`Message: "EMERGENCY! ${user?.fullName} has triggered an SOS. Last known location: https://maps.google.com/?q=${latitude},${longitude}"\n`);

    res.status(201).json({ alertId: alert.id, status: alert.status, message: 'SOS Triggered' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to trigger alert' });
  }
};

export const resolveAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const userId = req.user!.userId;

  try {
    const alert = await prisma.alert.updateMany({
      where: { id: id as string, userId, status: 'ACTIVE' },
      data: { status: 'RESOLVED', endTime: new Date() },
    });

    if (alert.count === 0) {
      res.status(400).json({ error: 'Active alert not found' });
      return;
    }

    console.log(`\n✅ [MOCK SMS] ✅\n"SAFE: ${userId} has resolved their emergency."\n`);

    res.status(200).json({ message: 'Alert resolved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve alert' });
  }
};
