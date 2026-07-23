import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/authMiddleware';
import { GoogleGenAI } from '@google/genai';

// ── Offline fallback responses ─────────────────────────────────────────────────
// NOTE: Uses `userName` from DB — no hardcoded names.

const getOfflineResponse = (message: string, userName: string, goal: string, experience: string = 'BEGINNER'): string => {
  const msg = message.toLowerCase();

  if (msg.includes('squat')) {
    return `Hey ${userName}, regarding your **Squat**:
    
1. **Bracing is everything**: Prioritize the valsalva maneuver. Inhale into your abdomen, push your obliques out, and lock your spine in place before descending.
2. **Knee valgus (caving)**: Focus on pushing your knees outward in the direction of your toes. Screw your feet actively into the floor.
3. **Depth check**: Ensure the hip crease drops below the top of the patella. Pause squats (holding 2s at bottom) are an elite tool to build confidence and explosive power from the hole.
    
Based on your goal of **${goal}**, aim for 3-5 sets of 4-6 reps at RPE 8 for compound strength adaptation.`;
  }

  if (msg.includes('bench')) {
    return `${userName}, let's optimize your **Bench Press**:

1. **Shoulder Packing**: Retract your shoulder blades (pull them together) and depress them (pull them down into your back pockets). This creates a solid foundation and protects your rotator cuffs.
2. **Leg Drive**: Keep your feet planted flat. Push forward (as if trying to slide your foot inside your shoe). This tension transfers energy from the ground, through your arched core, right into the barbell.
3. **Bar Path**: The bar shouldn't travel straight down and up. Lower it in a slight J-curve, touching around your sternum/nipple line, and press back and up towards your eyes.

For **${goal}**, I suggest keeping elbows tucked at a 45-60 degree angle to load the chest and triceps efficiently while sparing the shoulder joints.`;
  }

  if (msg.includes('deadlift')) {
    return `${userName}, regarding your **Deadlift** setup:

1. **Positioning**: The bar must start over your midfoot, roughly 1 inch from your shins. If it's too far forward, your lower back will take the load.
2. **Pull the Slack**: Before the plates leave the floor, pull up on the bar until you hear the click of the bar hitting the plate holes. This pre-tensions your hamstrings, lats, and spine.
3. **Lat Engagement**: Squeeze your armpits shut (imagine squeezing oranges there) to pack your lats. This keeps the bar close and locks your upper back.
4. **Leg Drive**: Don't think about 'pulling' the bar up. Think about 'pushing the floor away' through your midfoot.

Keep the reps clean, ${userName}. Keep your spine neutral and never sacrifice form for weight.`;
  }

  if (msg.includes('rpe')) {
    return `**RPE (Rate of Perceived Exertion)** is our primary tool to auto-regulate training intensity:

* **RPE 10**: Absolute maximum effort. Could not perform any more reps or load.
* **RPE 9**: Extremely heavy. Could perform exactly 1 more rep.
* **RPE 8**: Very solid training intensity. Could perform 2 more reps. (This is our sweet spot for compound strength).
* **RPE 7**: Moderate intensity. 3 reps left in the tank. (Great for speed/technical work).

By using RPE, if you slept poorly or have high fatigue, you adjust the weight down to hit the target RPE. If you feel like a machine, you load more. Train smart.`;
  }

  if (msg.includes('plate') || msg.includes('calculate') || msg.includes('weight')) {
    const match = msg.match(/\d+/);
    if (match) {
      const weight = parseInt(match[0]);
      if (weight >= 20) {
        const sideWeight = (weight - 20) / 2;
        let remainder = sideWeight;
        const plates: { [key: string]: number } = {};
        const availablePlates = [25, 20, 15, 10, 5, 2.5, 1.25];

        for (const plate of availablePlates) {
          if (remainder >= plate) {
            const count = Math.floor(remainder / plate);
            plates[`${plate}kg`] = count;
            remainder = remainder % plate;
          }
        }

        const plateString = Object.entries(plates)
          .map(([size, count]) => `${count}x ${size}`)
          .join(', ');

        return `To load **${weight}kg** on a standard 20kg barbell, place the following on **EACH SIDE**:
        
👉 **${plateString || 'None'}** (total side load: ${sideWeight}kg)

Make sure you use collars to lock the weight down securely!`;
      }
    }
    return `To calculate your plates, simply type a weight like 'how do I load 140kg'. I'll break down the exact plate configuration you need for a standard 20kg bar!`;
  }

  // Default response
  return `Greetings ${userName}. As your Stronghold AI Coach, I've analyzed your current focus on **${goal}** at the **${experience}** level. 

To maximize your performance:
1. Ensure your training volume (tonnage) increases progressively month-over-month.
2. Monitor your fatigue index — if readiness drops below 60%, schedule an active recovery session or deload.
3. Keep logs meticulously: track sets, reps, weight, and RPE.

*Note: To enable fully conversational, real-time AI reasoning, please configure the \`GEMINI_API_KEY\` in the backend environment settings. I will then unlock personalized coaching analytics.*

What lift or aspect of your programming would you like to troubleshoot next?`;
};

// ── Main handler ───────────────────────────────────────────────────────────────

export const chatWithCoach = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { message, image } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  let user: { name: string | null; primaryGoal: string; experienceLevel: string; weight: number | null } | null = null;

  try {
    user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, primaryGoal: true, experienceLevel: true, weight: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to retrieve user context.';
    return res.status(500).json({ error: msg });
  }

  const userName = user.name || 'Athlete';
  const userGoal = user.primaryGoal;
  const userExp = user.experienceLevel;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Offline mock — add small delay to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 600));
    let reply = getOfflineResponse(message, userName, userGoal, userExp);
    if (image) {
      reply = `*(Note: Multimodal image form analysis requires a live Gemini connection. I have served the offline guide in the meantime.)*\n\n${reply}`;
    }
    return res.status(200).json({ reply, source: 'offline' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const systemPrompt = `You are the STRONGHOLD AI Strength Coach. 
You are an elite, scientific, motivating, and no-nonsense coach for strength athletes, powerlifters, and bodybuilders. 
You avoid generic fitness advice. Instead, you offer technical cues (like scapular retraction, intra-abdominal bracing, knee valgus fixes, torque, J-curve bar paths).
If the user uploads an image/photo of their form, analyze their setup, joint angles, spine neutrality, or lift phase with biomechanical precision.
You speak to:
- Athlete Name: ${userName}
- Training Experience: ${userExp}
- Current Primary Goal: ${userGoal}
- Current Weight: ${user.weight ? user.weight + 'kg' : 'Not specified'}

Keep your tone: Scientific, motivating, elite, premium, clear.
Answer the athlete's question concisely. Format your response beautifully in Markdown. Use bolding and lists.`;

    const parts: any[] = [];

    if (image && typeof image === 'string') {
      const match = image.match(/^data:(image\/\w+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2]
          }
        });
      } else {
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: image
          }
        });
      }
    }

    parts.push({ text: message });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: parts
        }
      ],
      config: {
        systemInstruction: systemPrompt,
      },
    });

    const responseText = response.text || '';
    return res.status(200).json({ reply: responseText, source: 'gemini' });

  } catch (error: unknown) {
    // Gemini API failed — fall back to offline with a clear warning status (503)
    console.error('[AI Coach] Gemini API error:', error instanceof Error ? error.message : error);
    const reply = getOfflineResponse(message, userName, userGoal, userExp);
    return res.status(503).json({
      reply,
      source: 'offline-fallback',
      warning: 'AI service is temporarily unavailable. Serving offline response.',
    });
  }
};
