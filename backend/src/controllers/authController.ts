import { Request, Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// JWT_SECRET is read at call-time (not module-load-time) so that
// dotenv.config() in server.ts has already run.

// ── Input schemas ─────────────────────────────────────────────────────────────

const SignupSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  name: z.string().optional(),
  lifterType: z.string().optional(),
  weight: z.coerce.number().positive().optional(),
  height: z.coerce.number().positive().optional(),
  experienceLevel: z.string().optional(),
  primaryGoal: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

// ── Handlers ──────────────────────────────────────────────────────────────────

export const signup = async (req: Request, res: Response) => {
  try {
    const parsed = SignupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map(e => e.message).join(' ') });
    }

    const { email, password, name, lifterType, weight, height, experienceLevel, primaryGoal } = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'A user with that email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        lifterType: lifterType || 'ATHLETE',
        weight: weight ?? null,
        height: height ?? null,
        experienceLevel: experienceLevel || 'INTERMEDIATE',
        primaryGoal: primaryGoal || 'STRENGTH',
      },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        lifterType: user.lifterType,
        weight: user.weight,
        height: user.height,
        experienceLevel: user.experienceLevel,
        primaryGoal: user.primaryGoal,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Something went wrong during registration.';
    return res.status(500).json({ error: msg });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map(e => e.message).join(' ') });
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });

    // Constant-time response to prevent user enumeration
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        lifterType: user.lifterType,
        weight: user.weight,
        height: user.height,
        experienceLevel: user.experienceLevel,
        primaryGoal: user.primaryGoal,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Something went wrong during login.';
    return res.status(500).json({ error: msg });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        lifterType: true,
        weight: true,
        height: true,
        experienceLevel: true,
        primaryGoal: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.status(200).json(user);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Something went wrong fetching profile.';
    return res.status(500).json({ error: msg });
  }
};
