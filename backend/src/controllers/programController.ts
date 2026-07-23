import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/authMiddleware';
import { GoogleGenAI } from '@google/genai';

// Helper to define exercise schemes based on goal and experience
interface ExerciseTemplate {
  name: string;
  sets: number;
  reps: string;
  intensity: string;
}

const getProgramStructure = (
  goal: string,
  experience: string,
  daysPerWeek: number
): { name: string; description: string; days: { name: string; exercises: ExerciseTemplate[] }[] } => {
  const goalUpper = goal.toUpperCase();
  const expUpper = experience.toUpperCase();
  
  // Powerlifting SBD Focus Template
  if (goalUpper === 'POWERLIFTING' || goalUpper === 'STRENGTH') {
    const intensityBase = expUpper === 'ADVANCED' ? '80% / RPE 8.5' : expUpper === 'INTERMEDIATE' ? '75% / RPE 8' : '70% / RPE 7.5';
    const squatReps = expUpper === 'BEGINNER' ? '5' : '4-6';
    const deadliftReps = expUpper === 'BEGINNER' ? '5' : '3-5';

    if (daysPerWeek === 3) {
      return {
        name: `Apex Strength Triad (${experience} 3-Day)`,
        description: "A high-intensity 3-day SBD program focusing on driving peak torque in the big three compound movements through linear periodization.",
        days: [
          {
            name: "Day 1: Squat & Upper Push",
            exercises: [
              { name: "Barbell Back Squat", sets: 4, reps: squatReps, intensity: intensityBase },
              { name: "Barbell Bench Press", sets: 4, reps: "5", intensity: "70% / RPE 7.5" },
              { name: "Romanian Deadlift", sets: 3, reps: "8", intensity: "RPE 8" },
              { name: "Ab Wheel Rollout", sets: 3, reps: "10", intensity: "Bodyweight" }
            ]
          },
          {
            name: "Day 2: Bench Press Intensity & Upper Pull",
            exercises: [
              { name: "Barbell Bench Press", sets: 5, reps: "3-5", intensity: intensityBase },
              { name: "Barbell Row", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Dumbbell Lateral Raise", sets: 4, reps: "12", intensity: "RPE 8.5" }
            ]
          },
          {
            name: "Day 3: Deadlift Focus & Lower Accessory",
            exercises: [
              { name: "Conventional Barbell Deadlift", sets: 3, reps: deadliftReps, intensity: intensityBase },
              { name: "Pull-up", sets: 4, reps: "Max", intensity: "Bodyweight" },
              { name: "Barbell Bicep Curl", sets: 3, reps: "10", intensity: "RPE 7" }
            ]
          }
        ]
      };
    } else if (daysPerWeek === 4) {
      return {
        name: `Stronghold Powerlifting: SBD Focus (${experience} 4-Day)`,
        description: "The core Stronghold powerlifting layout. Splitting heavy squats, heavy benches, and deadlifts, with a dedicated technical accessory day.",
        days: [
          {
            name: "Day 1: Squat Focus & Posterior Chain",
            exercises: [
              { name: "Barbell Back Squat", sets: 5, reps: squatReps, intensity: intensityBase },
              { name: "Romanian Deadlift", sets: 3, reps: "8", intensity: "RPE 7.5" },
              { name: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight" }
            ]
          },
          {
            name: "Day 2: Bench Press Intensity & Lats",
            exercises: [
              { name: "Barbell Bench Press", sets: 5, reps: "5", intensity: intensityBase },
              { name: "Barbell Row", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Dumbbell Lateral Raise", sets: 3, reps: "15", intensity: "RPE 8" }
            ]
          },
          {
            name: "Day 3: Deadlift Focus & Upper Back",
            exercises: [
              { name: "Conventional Barbell Deadlift", sets: 3, reps: deadliftReps, intensity: intensityBase },
              { name: "Pull-up", sets: 4, reps: "8", intensity: "Bodyweight" },
              { name: "Barbell Bicep Curl", sets: 3, reps: "10", intensity: "RPE 7" }
            ]
          },
          {
            name: "Day 4: Technical Press & Hypertrophy Acc",
            exercises: [
              { name: "Overhead Barbell Press", sets: 4, reps: "6", intensity: "70% / RPE 8" },
              { name: "Dumbbell Lateral Raise", sets: 4, reps: "12", intensity: "RPE 9" },
              { name: "Barbell Bicep Curl", sets: 3, reps: "12", intensity: "RPE 8" }
            ]
          }
        ]
      };
    } else {
      // 5 or 6 Day Strength splits
      return {
        name: `Iron Syndicate Hyper-Strength (${experience} ${daysPerWeek}-Day)`,
        description: "Advanced daily undulating periodization (DUP) protocol targeting mechanical strain, SBD frequency, and heavy load adaptations.",
        days: Array.from({ length: daysPerWeek }).map((_, i) => {
          const dayNum = i + 1;
          if (dayNum === 1) {
            return {
              name: "Day 1: Squat Heavy & Pull",
              exercises: [
                { name: "Barbell Back Squat", sets: 5, reps: "4", intensity: "80% / RPE 9" },
                { name: "Pull-up", sets: 4, reps: "8", intensity: "Bodyweight" }
              ]
            };
          } else if (dayNum === 2) {
            return {
              name: "Day 2: Bench Press Heavy & Shoulders",
              exercises: [
                { name: "Barbell Bench Press", sets: 5, reps: "4", intensity: "80% / RPE 9" },
                { name: "Overhead Barbell Press", sets: 3, reps: "8", intensity: "RPE 8" }
              ]
            };
          } else if (dayNum === 3) {
            return {
              name: "Day 3: Deadlift Heavy & Abs",
              exercises: [
                { name: "Conventional Barbell Deadlift", sets: 3, reps: "3", intensity: "82% / RPE 9" },
                { name: "Ab Wheel Rollout", sets: 4, reps: "10", intensity: "Bodyweight" }
              ]
            };
          } else if (dayNum === 4) {
            return {
              name: "Day 4: Squat/Bench Technical & Volume",
              exercises: [
                { name: "Barbell Back Squat", sets: 3, reps: "8", intensity: "65% / RPE 7" },
                { name: "Barbell Bench Press", sets: 4, reps: "8", intensity: "65% / RPE 7" }
              ]
            };
          } else {
            return {
              name: `Day ${dayNum}: Accessory Focus`,
              exercises: [
                { name: "Romanian Deadlift", sets: 3, reps: "10", intensity: "RPE 8" },
                { name: "Barbell Row", sets: 3, reps: "10", intensity: "RPE 8" },
                { name: "Dumbbell Lateral Raise", sets: 3, reps: "15", intensity: "RPE 9" }
              ]
            };
          }
        })
      };
    }
  }

  // Hypertrophy Template (Bodybuilding)
  const repScheme = expUpper === 'BEGINNER' ? '8-10' : '10-12';
  const accessRepScheme = '12-15';
  
  if (daysPerWeek === 3) {
    // Classic Push/Pull/Legs
    return {
      name: `Hypertrophy Blueprint: Push/Pull/Legs (${experience} 3-Day)`,
      description: "A time-tested aesthetic-focused volume split routing maximum blood flow and metabolite accumulation to targeted muscle regions.",
      days: [
        {
          name: "Day 1: Push (Chest, Shoulders & Triceps)",
          exercises: [
            { name: "Barbell Bench Press", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Overhead Barbell Press", sets: 3, reps: repScheme, intensity: "RPE 7.5" },
            { name: "Dumbbell Lateral Raise", sets: 4, reps: accessRepScheme, intensity: "RPE 9" }
          ]
        },
        {
          name: "Day 2: Pull (Back & Biceps)",
          exercises: [
            { name: "Barbell Row", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Pull-up", sets: 4, reps: "Max", intensity: "Bodyweight" },
            { name: "Barbell Bicep Curl", sets: 4, reps: accessRepScheme, intensity: "RPE 8.5" }
          ]
        },
        {
          name: "Day 3: Legs & Core (Lower Body)",
          exercises: [
            { name: "Barbell Back Squat", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Romanian Deadlift", sets: 3, reps: repScheme, intensity: "RPE 8" },
            { name: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight" }
          ]
        }
      ]
    };
  } else if (daysPerWeek === 4) {
    // Upper / Lower Split
    return {
      name: `Hypertrophy Blueprint: Upper/Lower Split (${experience} 4-Day)`,
      description: "A 4-day split providing high frequency stimulation (2x per week per muscle group) to maximize muscle protein synthesis.",
      days: [
        {
          name: "Day 1: Upper Body A",
          exercises: [
            { name: "Barbell Bench Press", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Barbell Row", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Overhead Barbell Press", sets: 3, reps: repScheme, intensity: "RPE 7.5" },
            { name: "Barbell Bicep Curl", sets: 3, reps: accessRepScheme, intensity: "RPE 8" }
          ]
        },
        {
          name: "Day 2: Lower Body A",
          exercises: [
            { name: "Barbell Back Squat", sets: 4, reps: repScheme, intensity: "RPE 8" },
            { name: "Romanian Deadlift", sets: 3, reps: repScheme, intensity: "RPE 8" },
            { name: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight" }
          ]
        },
        {
          name: "Day 3: Upper Body B",
          exercises: [
            { name: "Pull-up", sets: 4, reps: "8-10", intensity: "Bodyweight" },
            { name: "Barbell Bench Press", sets: 3, reps: "6", intensity: "80% / RPE 8.5" },
            { name: "Dumbbell Lateral Raise", sets: 4, reps: accessRepScheme, intensity: "RPE 9.5" },
            { name: "Barbell Bicep Curl", sets: 3, reps: "12", intensity: "RPE 8.5" }
          ]
        },
        {
          name: "Day 4: Lower Body B",
          exercises: [
            { name: "Conventional Barbell Deadlift", sets: 3, reps: "5", intensity: "75% / RPE 8" },
            { name: "Barbell Back Squat", sets: 3, reps: "10", intensity: "60% / RPE 7" },
            { name: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight" }
          ]
        }
      ]
    };
  } else {
    // 5 or 6 Day splits (Bro Splits / Arnold Splits)
    return {
      name: `Stronghold Aesthetic Engine (${experience} ${daysPerWeek}-Day)`,
      description: "Elite high-density training blocks emphasizing volume accumulator sets, targeted isolation pumps, and hypertrophy stimulus.",
      days: Array.from({ length: daysPerWeek }).map((_, i) => {
        const dayNum = i + 1;
        if (dayNum === 1) {
          return {
            name: "Day 1: Chest & Triceps",
            exercises: [
              { name: "Barbell Bench Press", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Barbell Bicep Curl", sets: 3, reps: "12", intensity: "RPE 8" }
            ]
          };
        } else if (dayNum === 2) {
          return {
            name: "Day 2: Back & Biceps",
            exercises: [
              { name: "Barbell Row", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Pull-up", sets: 4, reps: "Max", intensity: "Bodyweight" }
            ]
          };
        } else if (dayNum === 3) {
          return {
            name: "Day 3: Quads & Hamstrings",
            exercises: [
              { name: "Barbell Back Squat", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Romanian Deadlift", sets: 3, reps: "10", intensity: "RPE 8" }
            ]
          };
        } else if (dayNum === 4) {
          return {
            name: "Day 4: Shoulders & Abs",
            exercises: [
              { name: "Overhead Barbell Press", sets: 4, reps: "8", intensity: "RPE 8" },
              { name: "Dumbbell Lateral Raise", sets: 4, reps: "15", intensity: "RPE 9" },
              { name: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight" }
            ]
          };
        } else {
          return {
            name: `Day ${dayNum}: Arm & Back Volume`,
            exercises: [
              { name: "Pull-up", sets: 3, reps: "8", intensity: "Bodyweight" },
              { name: "Barbell Bicep Curl", sets: 4, reps: "12", intensity: "RPE 9" }
            ]
          };
        }
      })
    };
  }
};

export const generateProgram = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { goal, experienceLevel, daysPerWeek } = req.body;

    if (!goal || !experienceLevel || !daysPerWeek) {
      return res.status(400).json({ error: 'Goal, experience level, and days per week are required.' });
    }

    const daysCount = parseInt(daysPerWeek);
    if (daysCount < 3 || daysCount > 6) {
      return res.status(400).json({ error: 'Weekly frequency must be between 3 and 6 days.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Get the generated program structure
    const programTemplate = getProgramStructure(goal, experienceLevel, daysCount);

    // Save to DB
    const createdProgram = await prisma.program.create({
      data: {
        userId: user.id,
        name: programTemplate.name,
        description: programTemplate.description,
        goal: goal.toUpperCase(),
        experienceLevel: experienceLevel.toUpperCase(),
        daysPerWeek: daysCount,
        durationWeeks: 4, // default 4-week cycle
        days: {
          create: programTemplate.days.map((day, dayIdx) => ({
            dayNumber: dayIdx + 1, // Sequential — overwritten below for safety
            name: day.name,
            exercises: {
              create: day.exercises.map((ex, order) => ({
                exerciseName: ex.name,
                sets: ex.sets,
                reps: ex.reps,
                intensity: ex.intensity,
                order: order + 1,
              })),
            },
          })),
        },
      },
      include: {
        days: {
          include: {
            exercises: true,
          },
        },
      },
    });

    // Overwrite the dayNumber sequentially for safety
    for (let i = 0; i < createdProgram.days.length; i++) {
      await prisma.programDay.update({
        where: { id: createdProgram.days[i].id },
        data: { dayNumber: i + 1 },
      });
    }

    // Refetch full program
    const fullProgram = await prisma.program.findUnique({
      where: { id: createdProgram.id },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            exercises: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return res.status(201).json(fullProgram);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error generating program.';
    return res.status(500).json({ error: msg });
  }
};

export const getUserPrograms = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const programs = await prisma.program.findMany({
      where: { userId },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            exercises: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(programs);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error retrieving user programs.';
    return res.status(500).json({ error: msg });
  }
};

export const getProgramDetail = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Fetch only if the program belongs to the requesting user
    const program = await prisma.program.findFirst({
      where: { id, userId },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            exercises: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    if (!program) {
      return res.status(404).json({ error: 'Program not found.' });
    }

    return res.status(200).json(program);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching program details.';
    return res.status(500).json({ error: msg });
  }
};

export const chatForProgram = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { message, history = [], currentProgram = null } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      reply: "The AI Coach is currently offline (Gemini API key is not configured). I can still generate default templates for you if you exit the chat and use the standard wizard builder!",
      program: null,
      source: 'offline-fallback'
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, experienceLevel: true, primaryGoal: true },
    });

    const userName = user?.name || 'Athlete';
    const userExp = user?.experienceLevel || 'INTERMEDIATE';
    const userGoal = user?.primaryGoal || 'STRENGTH';

    const systemPrompt = `You are the STRONGHOLD AI Strength Coach and Program Designer.
You talk to the athlete and help them build/refine their custom workout program template.
You must engage in a conversational chat, answering questions and asking for clarification where needed.
When you design or update the program, you MUST also output the structured program JSON matching the requested schema.

Athlete context:
- Name: ${userName}
- Training Experience: ${userExp}
- Current Primary Goal: ${userGoal}

Your training philosophy rules:
- For BEGINNER level, focus on simple compound lifts and safe accessory sets. Do NOT use advanced intensity techniques like drop sets, supersets, rest-pause.
- For INTERMEDIATE and ADVANCED levels, you can include drop sets, supersets, and advanced RPE schemes if appropriate or requested by the user.

You must return a JSON response matching this schema:
{
  "reply": "Conversational reply to the user, explaining any changes or asking a follow-up question. Markdown format is supported.",
  "program": null OR {
    "name": "Program Name",
    "description": "Short description of the program",
    "goal": "STRENGTH" | "HYPERTROPHY" | "POWERLIFTING" | "FITNESS",
    "experienceLevel": "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
    "daysPerWeek": number (typically 3 to 6),
    "days": [
      {
        "name": "e.g. Day 1: Upper Body Focus",
        "exercises": [
          {
            "name": "Exercise Name",
            "sets": number,
            "reps": "e.g. 5, 8-12, or 5x5",
            "intensity": "e.g. RPE 8, 75%, or Bodyweight"
          }
        ]
      }
    ]
  }
}

Current Draft Program (if any):
${currentProgram ? JSON.stringify(currentProgram, null, 2) : 'None. Please create a program from scratch based on the user request.'}
`;

    const contents = history.map((h: any) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }]
    }));

    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            program: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                goal: { type: 'string', enum: ['STRENGTH', 'HYPERTROPHY', 'POWERLIFTING', 'FITNESS'] },
                experienceLevel: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] },
                daysPerWeek: { type: 'integer' },
                days: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                      exercises: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            name: { type: 'string' },
                            sets: { type: 'integer' },
                            reps: { type: 'string' },
                            intensity: { type: 'string' }
                          },
                          required: ['name', 'sets', 'reps', 'intensity']
                        }
                      }
                    },
                    required: ['name', 'exercises']
                  }
                }
              },
              required: ['name', 'description', 'goal', 'experienceLevel', 'daysPerWeek', 'days']
            }
          },
          required: ['reply']
        }
      }
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);

    return res.status(200).json({
      reply: parsed.reply || "I've processed your request.",
      program: parsed.program || null,
      source: 'gemini'
    });

  } catch (error: unknown) {
    console.error('[AI Program Builder] Gemini API error:', error instanceof Error ? error.message : error);
    return res.status(200).json({
      reply: "The AI Coach encountered an error generating your program. Please try again, or use the standard wizard templates if this persists.",
      program: null,
      source: 'offline-error'
    });
  }
};

export const saveCustomProgram = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { program } = req.body;

    if (!program || !program.name || !Array.isArray(program.days)) {
      return res.status(400).json({ error: 'Valid program structured data is required.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const createdProgram = await prisma.program.create({
      data: {
        userId: user.id,
        name: program.name,
        description: program.description || 'Custom AI Generated Program',
        goal: (program.goal || 'STRENGTH').toUpperCase(),
        experienceLevel: (program.experienceLevel || 'INTERMEDIATE').toUpperCase(),
        daysPerWeek: parseInt(program.daysPerWeek) || program.days.length,
        durationWeeks: 4,
        days: {
          create: program.days.map((day: any, dayIdx: number) => ({
            dayNumber: dayIdx + 1,
            name: day.name || `Day ${dayIdx + 1}`,
            exercises: {
              create: (day.exercises || []).map((ex: any, order: number) => ({
                exerciseName: ex.name,
                sets: parseInt(ex.sets) || 3,
                reps: String(ex.reps) || '8-12',
                intensity: String(ex.intensity) || 'RPE 8',
                order: order + 1,
              })),
            },
          })),
        },
      },
      include: {
        days: {
          include: {
            exercises: true,
          },
        },
      },
    });

    for (let i = 0; i < createdProgram.days.length; i++) {
      await prisma.programDay.update({
        where: { id: createdProgram.days[i].id },
        data: { dayNumber: i + 1 },
      });
    }

    const fullProgram = await prisma.program.findUnique({
      where: { id: createdProgram.id },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            exercises: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return res.status(201).json(fullProgram);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error saving custom program.';
    return res.status(500).json({ error: msg });
  }
};
