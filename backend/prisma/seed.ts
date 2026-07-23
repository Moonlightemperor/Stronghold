import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a default test athlete
  const hashedPassword = await bcrypt.hash('stronghold123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'athlete@stronghold.com' },
    update: {},
    create: {
      email: 'athlete@stronghold.com',
      password: hashedPassword,
      name: 'Leonidas Holt',
      lifterType: 'POWERLIFTER',
      weight: 93.0,
      height: 180.0,
      experienceLevel: 'ADVANCED',
      primaryGoal: 'STRENGTH',
    },
  });
  console.log('Created test athlete:', testUser.email);

  // Seed daily analytics for the test athlete if they don't exist
  const existingAnalytics = await prisma.dailyAnalytics.findFirst({
    where: { userId: testUser.id },
  });

  if (!existingAnalytics) {
    console.log('Seeding 14 days of mock daily analytics for test athlete...');
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(now.getDate() - i);

      const dayOfWeek = date.getDay();
      let readinessScore = Math.floor(Math.random() * 20) + 70; // 70-90 baseline
      let volumeLoad = 0;
      let fatigueIndex = Math.floor(Math.random() * 20) + 30; // 30-50 baseline
      let activeMuscles = '{}';

      // Fluctuating schedule
      if (dayOfWeek === 1) { // Heavy Squat (Monday)
        volumeLoad = Math.floor(Math.random() * 2500) + 8500;
        readinessScore = Math.floor(Math.random() * 10) + 80;
        fatigueIndex = Math.floor(Math.random() * 10) + 65;
        activeMuscles = JSON.stringify({ Quads: 90, Glutes: 70, Hamstrings: 50 });
      } else if (dayOfWeek === 3) { // Heavy Bench (Wednesday)
        volumeLoad = Math.floor(Math.random() * 1500) + 5000;
        readinessScore = Math.floor(Math.random() * 10) + 85;
        fatigueIndex = Math.floor(Math.random() * 10) + 55;
        activeMuscles = JSON.stringify({ Chest: 95, Triceps: 85, Shoulders: 60 });
      } else if (dayOfWeek === 5) { // Heavy Deadlift (Friday)
        volumeLoad = Math.floor(Math.random() * 3000) + 9500;
        readinessScore = Math.floor(Math.random() * 15) + 70;
        fatigueIndex = Math.floor(Math.random() * 15) + 75;
        activeMuscles = JSON.stringify({ Hamstrings: 95, Back: 90, Glutes: 80 });
      } else if (dayOfWeek === 6) { // Arm volume (Saturday)
        volumeLoad = Math.floor(Math.random() * 1000) + 2500;
        readinessScore = Math.floor(Math.random() * 10) + 75;
        fatigueIndex = Math.floor(Math.random() * 10) + 45;
        activeMuscles = JSON.stringify({ Biceps: 85, Triceps: 85, Shoulders: 50 });
      } else {
        // Recovery days
        readinessScore = Math.floor(Math.random() * 10) + 88;
        fatigueIndex = Math.max(15, fatigueIndex - Math.floor(Math.random() * 15) - 10);
      }

      await prisma.dailyAnalytics.create({
        data: {
          userId: testUser.id,
          date,
          readinessScore,
          volumeLoad,
          fatigueIndex,
          activeMuscles,
        },
      });
    }
    console.log('Successfully seeded test athlete analytics.');
  }

  // Seed mock workouts for test athlete if they don't exist
  const existingWorkouts = await prisma.workout.findFirst({
    where: { userId: testUser.id },
  });

  if (!existingWorkouts) {
    console.log('Seeding mock workouts for test athlete...');
    const now = new Date();
    
    const mockWorkoutsData = [
      {
        name: 'Squat Focus',
        dateOffset: 1, // 1 day ago
        logs: [
          { exerciseName: 'Barbell Back Squat', setNumber: 1, weight: 140, reps: 5 },
          { exerciseName: 'Barbell Back Squat', setNumber: 2, weight: 160, reps: 3 },
          { exerciseName: 'Barbell Back Squat', setNumber: 3, weight: 175, reps: 1 },
          { exerciseName: 'Romanian Deadlift', setNumber: 1, weight: 120, reps: 8 },
          { exerciseName: 'Romanian Deadlift', setNumber: 2, weight: 130, reps: 8 },
        ]
      },
      {
        name: 'Bench Press Day',
        dateOffset: 3, // 3 days ago
        logs: [
          { exerciseName: 'Barbell Bench Press', setNumber: 1, weight: 100, reps: 5 },
          { exerciseName: 'Barbell Bench Press', setNumber: 2, weight: 115, reps: 3 },
          { exerciseName: 'Barbell Bench Press', setNumber: 3, weight: 125, reps: 1 },
          { exerciseName: 'Barbell Row', setNumber: 1, weight: 80, reps: 8 },
          { exerciseName: 'Barbell Row', setNumber: 2, weight: 90, reps: 8 },
        ]
      },
      {
        name: 'Deadlift Session',
        dateOffset: 5, // 5 days ago
        logs: [
          { exerciseName: 'Conventional Barbell Deadlift', setNumber: 1, weight: 180, reps: 5 },
          { exerciseName: 'Conventional Barbell Deadlift', setNumber: 2, weight: 200, reps: 3 },
          { exerciseName: 'Conventional Barbell Deadlift', setNumber: 3, weight: 210, reps: 1 },
          { exerciseName: 'Pull-up', setNumber: 1, weight: 0, reps: 8 },
          { exerciseName: 'Pull-up', setNumber: 2, weight: 0, reps: 8 },
        ]
      },
      {
        name: 'Upper Volume',
        dateOffset: 7, // 7 days ago
        logs: [
          { exerciseName: 'Barbell Bench Press', setNumber: 1, weight: 90, reps: 8 },
          { exerciseName: 'Barbell Bench Press', setNumber: 2, weight: 100, reps: 8 },
          { exerciseName: 'Barbell Bench Press', setNumber: 3, weight: 110, reps: 5 },
          { exerciseName: 'Overhead Barbell Press', setNumber: 1, weight: 60, reps: 8 },
          { exerciseName: 'Overhead Barbell Press', setNumber: 2, weight: 65, reps: 6 },
        ]
      },
      {
        name: 'Lower Power',
        dateOffset: 9, // 9 days ago
        logs: [
          { exerciseName: 'Barbell Back Squat', setNumber: 1, weight: 140, reps: 5 },
          { exerciseName: 'Barbell Back Squat', setNumber: 2, weight: 160, reps: 5 },
          { exerciseName: 'Barbell Back Squat', setNumber: 3, weight: 170, reps: 3 },
          { exerciseName: 'Ab Wheel Rollout', setNumber: 1, weight: 0, reps: 12 },
          { exerciseName: 'Ab Wheel Rollout', setNumber: 2, weight: 0, reps: 12 },
        ]
      }
    ];

    for (const w of mockWorkoutsData) {
      const date = new Date();
      date.setDate(now.getDate() - w.dateOffset);
      
      await prisma.workout.create({
        data: {
          userId: testUser.id,
          name: w.name,
          date,
          completed: true,
          logs: {
            create: w.logs.map(log => {
              const weight = log.weight;
              const reps = log.reps;
              const oneRepMax = reps === 1 ? weight : weight * (1 + reps / 30);
              return {
                exerciseName: log.exerciseName,
                setNumber: log.setNumber,
                weight,
                reps,
                oneRepMax: parseFloat(oneRepMax.toFixed(1))
              };
            })
          }
        }
      });
    }
    console.log('Seeded mock workouts successfully.');
  }

  // Exercises Library
  const exercises = [
    {
      name: "Barbell Back Squat",
      category: "LEGS",
      subCategory: "SBD",
      description: "The foundational lower body lift focusing on maximum quad recruitment, glute development, and core stability.",
      execution: "Set the barbell in a rack at upper-chest height. Position yourself under the bar, resting it across your traps, and grip the bar firmly;Unrack the bar and take two clean steps back to establish your stance;Set your feet slightly wider than shoulder-width with toes flared 15-30 degrees;Take a deep breath into your belly and brace your core as if preparing to get punched;Initiate the descent by bending at the hips and knees simultaneously, keeping your chest up;Lower yourself until the crease of your hips is below the top of your knees (below parallel);Drive through the mid-foot, pushing the floor away to return to a standing position. Lock out your hips and knees.",
      primaryMuscles: "Quadriceps,Glutes",
      secondaryMuscles: "Hamstrings,Adductors,Erector Spinae,Core",
      commonMistakes: "Knees caving inwards (valgus collapse);Heels lifting off the ground shifting weight forward;Rounding the lower back at the bottom (butt wink);Cutting depth short of parallel.",
      coachingCues: "Screw your feet into the floor;Drive the floor away;Keep chest proud;Push your knees out",
      alternatives: "Safety Bar Squat,Front Squat,Leg Press,Bulgarian Split Squat",
      beginnerTips: "Start with Goblet Squats using a dumbbell to master the squat pattern and build depth confidence before loading a barbell.",
      advancedTips: "Utilize pause squats at the bottom (1.5-second hold) to eliminate kinetic energy bounce and build explosive power from the hole."
    },
    {
      name: "Barbell Bench Press",
      category: "CHEST",
      subCategory: "SBD",
      description: "The gold standard upper-body push, maximizing mechanical tension on the chest, anterior delts, and triceps.",
      execution: "Lie flat on the bench, lining your eyes up directly under the racked barbell;Grip the bar slightly wider than shoulder-width. Pull your shoulder blades together and down into the bench;Plant your feet flat on the floor, pushing them back to create leg drive tension;Unrack the bar and stabilize it directly over your shoulder joints;Lower the bar in a controlled path, touching your chest at the sternum (approx. nipple line);Ensure your elbows are tucked at roughly 45-60 degrees relative to your torso, not flared;Press the bar back up in a slight J-curve path to the starting position, locking out the elbows.",
      primaryMuscles: "Pectoralis Major,Triceps Brachii",
      secondaryMuscles: "Anterior Deltoid,Lats,Forearms",
      commonMistakes: "Flaring elbows to 90 degrees (puts shoulder at risk);Lifting feet or hips off the bench;Bouncing the bar off the chest;Incomplete elbow lockout at top.",
      coachingCues: "Bend the bar in half;Push yourself away from the bar;Keep shoulder blades packed;Drive heels into the floor",
      alternatives: "Dumbbell Bench Press,Weighted Dips,Incline Barbell Bench Press",
      beginnerTips: "Ensure your grip is symmetrical using the knurling rings. Focus on keeping the wrists stacked vertically over the elbows.",
      advancedTips: "Incorporate leg drive. Push your feet forward (as if sliding them inside your shoes) to transfer kinetic energy from the floor through your core into the press."
    },
    {
      name: "Conventional Barbell Deadlift",
      category: "BACK",
      subCategory: "SBD",
      description: "A supreme test of total-body pulling strength, targeting the entire posterior chain from calves to traps.",
      execution: "Stand with feet hip-width apart, the barbell positioned over the middle of your feet (about 1 inch from your shins);Bend over and grip the bar outside your shins, using a double overhand or hook grip;Bend your knees until your shins touch the bar. Flatten your back and pull your chest up to set your spine;Engage your lats by imagining squeezing oranges in your armpits. Pull the slack out of the bar;Drive your feet through the floor, pulling the bar up along your shins by extending hips and knees;Push your hips forward at the top to lock out the lift, standing tall with shoulders pinned back;Lower the bar by pushing your hips back first, then bending knees once the bar passes them.",
      primaryMuscles: "Hamstrings,Glutes,Erector Spinae",
      secondaryMuscles: "Lats,Trapezius,Forearms (Grip),Core",
      commonMistakes: "Rounding the lower back (cat backing);Positioning the bar too far forward (not touching shins);Hips starting too low (squatting the weight);Hyperextending the spine at lockout.",
      coachingCues: "Pull the slack out of the bar;Push the floor away;Squeeze oranges in your armpits;Stand tall",
      alternatives: "Sumo Deadlift,Hex Bar Deadlift,Romanian Deadlift",
      beginnerTips: "Master the hip hinge pattern using a broomstick or light kettlebell before pulling from the floor. Keep the bar in contact with your skin.",
      advancedTips: "Focus on pulling the 'slack' out of the bar before the lift begins. You should hear the plates click against the sleeve before your feet pull it off the floor."
    },
    {
      name: "Overhead Barbell Press",
      category: "SHOULDERS",
      subCategory: "Compound",
      description: "A premier overhead pressing movement that tests shoulder power, upper back stability, and core rigidity.",
      execution: "Set the bar at chest height in the rack. Grab the bar just outside shoulder-width;Step under the bar and rack it on your front shoulders. Keep wrists straight and elbows slightly in front of the bar;Unrack, step back, squeeze your glutes and quads, and brace your core;Tilt your head back slightly to clear the bar's path, and press the bar straight overhead;Once the bar clears your forehead, push your head forward (look through the window) and lock out overhead;Lower the bar under control back to your shoulders, tilting your head back slightly again.",
      primaryMuscles: "Anterior Deltoid,Triceps Brachii",
      secondaryMuscles: "Lateral Deltoid,Upper Trapezius,Serratus Anterior,Core",
      commonMistakes: "Leaning back excessively to simulate a bench press;Elbows flaring too wide on the setup;Using leg drive (which makes it a Push Press).",
      coachingCues: "Squeeze your glutes;Punch the ceiling;Elbows under the bar;Look through the window",
      alternatives: "Dumbbell Shoulder Press,Landmine Press,Handstand Pushups",
      beginnerTips: "If the barbell is too heavy, start with dumbbells or a lightweight pre-loaded EZ bar to build pressing strength.",
      advancedTips: "Active shoulders at lockout: push up against the bar at the peak of the lift to engage the trapezius for maximum shoulder joint stability."
    },
    {
      name: "Barbell Row",
      category: "BACK",
      subCategory: "Compound",
      description: "A heavy compound pulling exercise targeting upper back thickness, lat width, and isometric lower back strength.",
      execution: "Stand with feet shoulder-width apart, bar over mid-foot. Hinge at hips until torso is near parallel to floor;Grip the bar with an overhand grip, slightly wider than shoulder-width, keeping back flat;Pull the bar toward your lower chest/upper abdomen, driving elbows high and squeezing shoulder blades;Lower the bar with control to a fully hung arm position before starting the next rep.",
      primaryMuscles: "Latissimus Dorsi,Rhomboids,Middle Trapezius",
      secondaryMuscles: "Rear Deltoid,Biceps Brachii,Erector Spinae",
      commonMistakes: "Standing up too straight (using hips to cheat);Rounding the spine;Bouncing the chest down to meet the bar.",
      coachingCues: "Pull with your elbows;Squeeze shoulder blades;Keep torso locked;Pin collarbones back",
      alternatives: "Chest Supported Row,One-Arm Dumbbell Row,T-Bar Row",
      beginnerTips: "Keep the weight light enough to hold the bent-over position without your torso angle changing between reps.",
      advancedTips: "Vary your grip. An underhand grip (Yates Row) increases bicep recruitment and shifts emphasis to the lower lats."
    },
    {
      name: "Pull-up",
      category: "BACK",
      subCategory: "Bodyweight",
      description: "The ultimate bodyweight upper back builder, developing wide lats and high relative body strength.",
      execution: "Grip a pull-up bar with an overhand grip, hands wider than shoulder-width;Hang at full extension, chest up, core braced, feet crossed or straight;Pull your body up by driving elbows down toward your ribs, leading with your chest;Pull until your chin clears the bar, squeezing the shoulder blades together;Lower yourself under control back to a dead hang position.",
      primaryMuscles: "Latissimus Dorsi,Biceps Brachii",
      secondaryMuscles: "Lower Trapezius,Rhomboids,Brachialis,Core",
      commonMistakes: "Using leg swing (kipping) to gain momentum;Not going all the way down to a dead hang;Rounded shoulders at the top.",
      coachingCues: "Elbows to pockets;Lead with the chest;Depress shoulder blades first;Stay hollow",
      alternatives: "Lat Pulldown,Chin-up,Assisted Pull-up Machine",
      beginnerTips: "Use a resistance band looped around your foot or perform eccentric-only pull-ups (jump up, lower slowly) to build initial strength.",
      advancedTips: "Add external load using a dip belt. Squeeze a tennis ball between your thighs during the lift to increase full-body tension."
    },
    {
      name: "Romanian Deadlift",
      category: "LEGS",
      subCategory: "Accessory",
      description: "A supreme hip hinge variant isolating hamstrings and glutes through an eccentric loading pattern.",
      execution: "Stand tall holding a barbell with an overhand grip, shoulders back, knees slightly unlocked (10-15 degrees);Hinge at the hips, pushing them back as far as possible, letting the bar slide down your thighs;Keep your back flat and shoulder blades packed. Lower the bar until you feel a deep stretch in hamstrings;Drive your hips forward, contracting glutes to return to a standing position.",
      primaryMuscles: "Hamstrings,Glutes",
      secondaryMuscles: "Erector Spinae,Forearms,Adductor Magnus",
      commonMistakes: "Bending the knees too much (turning it into a squat);Rounding the lumbar spine;Letting the bar drift away from the legs.",
      coachingCues: "Push hips back;Paint your shins;Soft knees, stiff legs;Squeeze glutes at top",
      alternatives: "Dumbbell Romanian Deadlift,Good Morning,Glute-Ham Developer (GHD)",
      beginnerTips: "Stand with your heels 6 inches from a wall. Hinge back until your glutes touch the wall to learn the hip hinge motion.",
      advancedTips: "Incorporate a 3-second eccentric (lowering) phase to maximize micro-tears in the muscle fibers, promoting hypertrophy."
    },
    {
      name: "Dumbbell Lateral Raise",
      category: "SHOULDERS",
      subCategory: "Accessory",
      description: "An isolation movement targeting the lateral deltoid to develop upper-body width and a capped shoulder look.",
      execution: "Stand holding dumbbells at your sides, torso tilted slightly forward (10 degrees), core tight;Raise dumbbells out to your sides in a wide arc, leading with your elbows;Slightly tilt the dumbbells at the top (pinkies high) and raise until arms are parallel to the floor;Lower the dumbbells slowly under control back to the starting position.",
      primaryMuscles: "Lateral Deltoid",
      secondaryMuscles: "Anterior Deltoid,Supraspinatus,Upper Trapezius",
      commonMistakes: "Swinging the torso to lift heavy weights;Raising arms straight forward rather than in the scapular plane;Shrugging shoulders (using traps).",
      coachingCues: "Pour the water pitchers;Reach wide, not high;Keep shoulders down;Leads with elbows",
      alternatives: "Cable Lateral Raise,Machine Lateral Raise",
      beginnerTips: "Try this exercise seated to eliminate body swing. Keep the weight light; form is far more important than load here.",
      advancedTips: "Perform lateral raises leaning away from a post (holding onto a pole) to load the lateral delt in its fully stretched position."
    },
    {
      name: "Barbell Bicep Curl",
      category: "ARMS",
      subCategory: "Accessory",
      description: "The classic isolation exercise to maximize loading and build mass in the bicep muscles.",
      execution: "Stand tall holding a barbell with an underhand grip, hands shoulder-width apart;Keep elbows pinned close to your sides, chest tall, and knees slightly bent;Curl the bar upward toward chest height by flexing the elbows, keeping upper arms fixed;Squeeze biceps at the top, then lower the bar with control to full extension.",
      primaryMuscles: "Biceps Brachii",
      secondaryMuscles: "Brachialis,Forearms",
      commonMistakes: "Swinging the back to lift the bar;Elbows drifting forward too much (recruiting front delts);Not extending arms fully at the bottom.",
      coachingCues: "Pin elbows to ribs;Squeeze at the top;No back swing;Control the descent",
      alternatives: "Dumbbell Incline Curl,Hammer Curl,Preacher Curl",
      beginnerTips: "Keep your back flat against a wall while curling to isolate your biceps and prevent cheating with body momentum.",
      advancedTips: "Implement a slow negative (4 seconds down) and force a full tricep contraction at the bottom to reset bicep length and tension."
    },
    {
      name: "Ab Wheel Rollout",
      category: "CORE",
      subCategory: "Accessory",
      description: "An advanced anti-extension core exercise building supreme abdominal strength and stability.",
      execution: "Kneel on a soft pad. Grab the handles of the ab wheel, positioning it directly under your shoulders;Tuck your chin, round your upper back slightly, and squeeze your glutes (posterior pelvic tilt);Roll the wheel forward, maintaining a rigid spine. Lower your body as far as possible without arching your back;Contract your abs to pull the wheel back under your shoulders, maintaining a rounded/flat back.",
      primaryMuscles: "Rectus Abdominis,Obliques,Transverse Abdominis",
      secondaryMuscles: "Lats,Pectorals,Hip Flexors",
      commonMistakes: "Sagging lower back (hyper-extending lumbar spine);Pulling back using hips/hip flexors instead of abs;Losing posterior pelvic tilt.",
      coachingCues: "Squeeze glutes;Keep tailbone tucked;Pull with your stomach;Don't sit back",
      alternatives: "Plank,Hanging Leg Raise,Stability Ball Rollout",
      beginnerTips: "Perform rollouts facing a wall, stopping the wheel against the wall to limit range of motion until strength increases.",
      advancedTips: "Progress to standing ab wheel rollouts or add resistance bands to load the peak stretch position."
    }
  ];

  for (const exercise of exercises) {
    const created = await prisma.exercise.upsert({
      where: { name: exercise.name },
      update: exercise,
      create: exercise,
    });
    console.log(`Seeded exercise: ${created.name} (${created.category})`);
  }

  // Pre-seed some default programs
  const defaultPrograms = [
    {
      name: "Stronghold Powerlifting: SBD Focus",
      description: "An intensive 4-day linear periodization program specifically built to add weight to your Squat, Bench, and Deadlift. Focuses on heavy compound strength.",
      goal: "POWERLIFTING",
      experienceLevel: "INTERMEDIATE",
      daysPerWeek: 4,
      durationWeeks: 4,
      days: {
        create: [
          {
            dayNumber: 1,
            name: "Squat Focus & Lower Accessory",
            exercises: {
              create: [
                { exerciseName: "Barbell Back Squat", sets: 5, reps: "5", intensity: "75% / RPE 8", order: 1 },
                { exerciseName: "Romanian Deadlift", sets: 3, reps: "8", intensity: "RPE 7", order: 2 },
                { exerciseName: "Ab Wheel Rollout", sets: 3, reps: "10", intensity: "Bodyweight", order: 3 }
              ]
            }
          },
          {
            dayNumber: 2,
            name: "Bench Press Intensity & Upper Pull",
            exercises: {
              create: [
                { exerciseName: "Barbell Bench Press", sets: 5, reps: "5", intensity: "75% / RPE 8", order: 1 },
                { exerciseName: "Barbell Row", sets: 4, reps: "8", intensity: "RPE 8", order: 2 },
                { exerciseName: "Dumbbell Lateral Raise", sets: 4, reps: "12", intensity: "RPE 8", order: 3 }
              ]
            }
          },
          {
            dayNumber: 3,
            name: "Deadlift Focus & Pulling Accessory",
            exercises: {
              create: [
                { exerciseName: "Conventional Barbell Deadlift", sets: 3, reps: "4", intensity: "80% / RPE 8.5", order: 1 },
                { exerciseName: "Pull-up", sets: 4, reps: "8", intensity: "Bodyweight", order: 2 },
                { exerciseName: "Barbell Bicep Curl", sets: 3, reps: "10", intensity: "RPE 7", order: 3 }
              ]
            }
          },
          {
            dayNumber: 4,
            name: "Overhead Pressing & Upper Accessory",
            exercises: {
              create: [
                { exerciseName: "Overhead Barbell Press", sets: 4, reps: "6", intensity: "70% / RPE 8", order: 1 },
                { exerciseName: "Weighted Dips", sets: 3, reps: "8", intensity: "RPE 8", order: 2 },
                { exerciseName: "Dumbbell Lateral Raise", sets: 3, reps: "15", intensity: "RPE 9", order: 3 }
              ]
            }
          }
        ]
      }
    },
    {
      name: "Hypertrophy Blueprint: Aesthetic Volume",
      description: "A high-volume 3-day split designed to pack on muscle mass. Highlights core compound lifts combined with targeted isolation movements.",
      goal: "HYPERTROPHY",
      experienceLevel: "BEGINNER",
      daysPerWeek: 3,
      durationWeeks: 4,
      days: {
        create: [
          {
            dayNumber: 1,
            name: "Day 1: Legs & Core",
            exercises: {
              create: [
                { exerciseName: "Barbell Back Squat", sets: 4, reps: "8-10", intensity: "RPE 7.5", order: 1 },
                { exerciseName: "Romanian Deadlift", sets: 3, reps: "10-12", intensity: "RPE 8", order: 2 },
                { exerciseName: "Ab Wheel Rollout", sets: 3, reps: "12", intensity: "Bodyweight", order: 3 }
              ]
            }
          },
          {
            dayNumber: 2,
            name: "Day 2: Chest, Shoulders & Arms",
            exercises: {
              create: [
                { exerciseName: "Barbell Bench Press", sets: 4, reps: "8-10", intensity: "RPE 8", order: 1 },
                { exerciseName: "Overhead Barbell Press", sets: 3, reps: "10", intensity: "RPE 7.5", order: 2 },
                { exerciseName: "Barbell Bicep Curl", sets: 4, reps: "12", intensity: "RPE 8.5", order: 3 }
              ]
            }
          },
          {
            dayNumber: 3,
            name: "Day 3: Back & Posterior Shoulders",
            exercises: {
              create: [
                { exerciseName: "Barbell Row", sets: 4, reps: "10", intensity: "RPE 8", order: 1 },
                { exerciseName: "Pull-up", sets: 4, reps: "Max", intensity: "Bodyweight", order: 2 },
                { exerciseName: "Dumbbell Lateral Raise", sets: 4, reps: "15", intensity: "RPE 9", order: 3 }
              ]
            }
          }
        ]
      }
    }
  ];

  for (const prog of defaultPrograms) {
    const existing = await prisma.program.findFirst({
      where: { name: prog.name }
    });
    if (!existing) {
      const created = await prisma.program.create({
        data: prog,
        include: { days: { include: { exercises: true } } }
      });
      console.log(`Seeded program: ${created.name}`);
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
