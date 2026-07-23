import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// Returns start-of-day (midnight UTC) for a given date
function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// Returns end-of-day (23:59:59.999 UTC) for a given date
function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

export const getAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    // Return the last 14 calendar days (not last 14 rows)
    const since = new Date();
    since.setDate(since.getDate() - 13);
    since.setUTCHours(0, 0, 0, 0);

    const logs = await prisma.dailyAnalytics.findMany({
      where: { userId, date: { gte: since } },
      orderBy: { date: 'asc' },
    });

    return res.status(200).json(logs);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching analytics.';
    return res.status(500).json({ error: msg });
  }
};

export const logWorkoutSession = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { name, logs } = req.body;

    if (!Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({ error: 'Workout session logs cannot be empty.' });
    }

    // Create completed Workout
    const workout = await prisma.workout.create({
      data: {
        userId: userId!,
        name: name || 'Logged Training Session',
        completed: true,
        logs: {
          create: logs.map((log: any) => {
            const weight = parseFloat(log.weight);
            const reps = parseInt(log.reps);
            const rpe = log.rpe ? parseFloat(log.rpe) : null;

            // Epley 1RM formula: w * (1 + r/30)
            const oneRepMax = reps === 1 ? weight : weight * (1 + reps / 30);
            return {
              exerciseName: log.exerciseName,
              setNumber: parseInt(log.setNumber),
              weight,
              reps,
              rpe,
              oneRepMax: parseFloat(oneRepMax.toFixed(1)),
            };
          }),
        },
      },
      include: { logs: true },
    });

    // ── Calculate metrics for DailyAnalytics ─────────────────────────────────
    const totalVolume = logs.reduce(
      (acc: number, log: any) => acc + parseFloat(log.weight) * parseInt(log.reps),
      0
    );

    let quadVolume = 0;
    let chestVolume = 0;
    let backVolume = 0;
    let shoulderVolume = 0;
    let armVolume = 0;
    let coreVolume = 0;

    for (const log of logs) {
      const nameL = (log.exerciseName as string).toLowerCase();
      const volume = parseFloat(log.weight) * parseInt(log.reps);

      if (nameL.includes('squat')) quadVolume += volume;
      if (nameL.includes('deadlift') || nameL.includes('romanian')) backVolume += volume;
      if (nameL.includes('bench') || nameL.includes('dip')) chestVolume += volume;
      if (nameL.includes('row') || nameL.includes('pull')) backVolume += volume;
      if (nameL.includes('press') && !nameL.includes('bench')) shoulderVolume += volume;
      if (nameL.includes('curl') || nameL.includes('pushdown')) armVolume += volume;
      if (nameL.includes('abs') || nameL.includes('ab ') || nameL.includes('wheel') || nameL.includes('rollout') || nameL.includes('plank') || nameL.includes('core')) coreVolume += volume;
    }

    const maxVolume = Math.max(quadVolume, chestVolume, backVolume, shoulderVolume, armVolume, coreVolume, 1);
    const activeMusclesObj = {
      Chest: Math.round((chestVolume / maxVolume) * 100),
      Quads: Math.round((quadVolume / maxVolume) * 100),
      Back: Math.round((backVolume / maxVolume) * 100),
      Shoulders: Math.round((shoulderVolume / maxVolume) * 100),
      Arms: Math.round((armVolume / maxVolume) * 100),
      Core: Math.round((coreVolume / maxVolume) * 100),
    };

    // Deterministic fatigue index — no random component
    const fatigueIndex = Math.min(Math.round((totalVolume / 12000) * 100), 100);

    // Readiness: inverse of fatigue, capped 10–100, fully deterministic
    const readinessScore = Math.max(10, Math.min(100, 100 - fatigueIndex));

    // ── Upsert DailyAnalytics for today ──────────────────────────────────────
    // Uses a compound where clause on (userId + date range) to prevent
    // duplicate rows when multiple sessions are logged on the same day.
    const today = new Date();
    const dayStart = startOfDay(today);
    const dayEnd = endOfDay(today);

    const existingAnalytics = await prisma.dailyAnalytics.findFirst({
      where: { userId: userId!, date: { gte: dayStart, lte: dayEnd } },
    });

    if (existingAnalytics) {
      // Accumulate volume and recalculate metrics for the day
      const newTotalVolume = existingAnalytics.volumeLoad + totalVolume;
      const newFatigue = Math.min(Math.round((newTotalVolume / 12000) * 100), 100);
      const newReadiness = Math.max(10, Math.min(100, 100 - newFatigue));

      await prisma.dailyAnalytics.update({
        where: { id: existingAnalytics.id },
        data: {
          volumeLoad: newTotalVolume,
          fatigueIndex: newFatigue,
          readinessScore: newReadiness,
          activeMuscles: JSON.stringify(activeMusclesObj),
        },
      });
    } else {
      await prisma.dailyAnalytics.create({
        data: {
          userId: userId!,
          date: today,
          volumeLoad: totalVolume,
          fatigueIndex,
          readinessScore,
          activeMuscles: JSON.stringify(activeMusclesObj),
        },
      });
    }

    return res.status(201).json(workout);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error logging workout session.';
    return res.status(500).json({ error: msg });
  }
};

export const getWorkouts = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const page = Math.max(1, parseInt((req.query.page as string) || '1'));
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '20')));
    const skip = (page - 1) * limit;

    const [workouts, total] = await Promise.all([
      prisma.workout.findMany({
        where: { userId },
        include: { logs: true },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      prisma.workout.count({ where: { userId } }),
    ]);

    return res.status(200).json({
      data: workouts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching workouts.';
    return res.status(500).json({ error: msg });
  }
};
