import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const getAllExercises = async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;

    const whereClause: any = {};

    if (category) {
      const catUpper = String(category).toUpperCase();
      if (catUpper === 'SBD') {
        whereClause.subCategory = 'SBD';
      } else {
        whereClause.category = catUpper;
      }
    }

    if (search) {
      // Basic contains search
      whereClause.name = {
        contains: String(search),
      };
    }

    const exercises = await prisma.exercise.findMany({
      where: whereClause,
      orderBy: { name: 'asc' },
    });

    return res.status(200).json(exercises);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching exercises.';
    return res.status(500).json({ error: msg });
  }
};

export const getExerciseDetail = async (req: Request, res: Response) => {
  try {
    const { idOrName } = req.params;

    // First try finding by UUID id
    let exercise = await prisma.exercise.findUnique({
      where: { id: idOrName },
    });

    // If not found, try finding by name (slugified/case insensitive match)
    if (!exercise) {
      exercise = await prisma.exercise.findFirst({
        where: {
          name: {
            equals: idOrName,
          },
        },
      });
    }

    if (!exercise) {
      return res.status(404).json({ error: 'Exercise not found.' });
    }

    return res.status(200).json(exercise);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching exercise details.';
    return res.status(500).json({ error: msg });
  }
};
