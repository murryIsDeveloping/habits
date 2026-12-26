// Home workouts: 20 minutes, no equipment beyond a sturdy chair, a wall and some floor.
// Safe to edit. Every workout is 3 minutes warming up, 3 rounds of 5 moves (15 minutes), 2 minutes of stretching.

// Figures are stick people on a 100 x 70 grid with the floor at 63. Each pose is
//   'head shoulder hip / elbow hand / knee foot / other elbow hand / other knee foot'
// The other arm and leg are optional. Two poses make a movement, one pose is a hold.
const _UP = '50,12 50,20 50,39 / 51,29 52,38 / 51,51 50,63';
const _PLANK = '76,41 68,44 47,51 / 68,53 68,63 / 34,57 21,62';
const _FOURS = '70,39 62,42 42,43 / 62,52 62,63 / 42,62 28,62';
const _BACK = '19,60 28,61 48,61';

// name, how to do it, an easier version, poses, and `sides` when you swap halfway
const MOVES = {
  squat: { name: 'Squats', how: 'Feet shoulder-width apart. Sit back as if onto a chair, then stand tall.', easy: 'Sit down onto a real chair and stand up again.', poses: ['50,12 50,20 50,39 / 59,24 68,23 / 51,51 50,63', '55,23 51,31 38,47 / 60,35 69,34 / 54,50 50,63'] },
  pushup: { name: 'Push-ups', how: 'Body in one straight line. Chest towards the floor, then push away.', easy: 'Drop your knees, or push against a kitchen bench.', poses: [_PLANK, '75,54 67,56 46,58 / 58,52 68,63 / 34,60 21,62'] },
  lunge: { name: 'Reverse lunges', how: 'Step back and lower that knee towards the floor. Swap legs each time.', easy: 'Hold a wall and only go halfway down.', poses: [_UP, '50,20 50,28 49,46 / 46,37 51,45 / 62,49 61,63 / / 43,60 29,61'] },
  bridge: { name: 'Glute bridges', how: 'On your back, knees bent. Squeeze and lift your hips, then lower slowly.', easy: 'Lift only as high as is comfortable.', poses: [_BACK + ' / 37,62 46,62 / 61,49 63,63', '19,60 28,61 48,49 / 37,62 46,62 / 63,49 63,63'] },
  plank: { name: 'Plank', how: 'Elbows under shoulders, body long, belly braced. Keep breathing.', easy: 'Rest your knees on the floor.', poses: ['76,47 68,50 47,54 / 68,62 78,62 / 34,58 21,62'] },
  side: { name: 'Side plank', how: 'On one elbow, hips lifted, body in one line.', easy: 'Bend your knees and keep them on the floor.', sides: true, poses: ['72,38 65,44 46,52 / 65,62 74,62 / 33,57 20,62 / 65,34 65,24'] },
  superman: { name: 'Back lifts', how: 'Face down, arms ahead. Lift chest and legs a little, pause, lower.', easy: 'Lift only your chest, hands by your sides.', poses: ['77,58 69,61 48,62 / 79,62 89,62 / 35,62 22,62', '77,49 69,54 48,61 / 79,50 89,46 / 35,58 22,52'] },
  climber: { name: 'Mountain climbers', how: 'From the top of a push-up, bring one knee at a time towards your chest.', easy: 'Step slowly, or lean on a bench.', poses: [_PLANK + ' / / 58,57 47,62', '76,41 68,44 47,51 / 68,53 68,63 / 58,57 47,62 / / 34,57 21,62'] },
  deadbug: { name: 'Dead bugs', how: 'On your back. Lower one arm and the opposite leg, come back, swap. Keep your back flat.', easy: 'Move only your legs.', poses: [_BACK + ' / 28,51 28,41 / 49,47 62,47', _BACK + ' / 19,54 11,49 / 61,57 74,56 / 28,51 28,41 / 49,47 62,47'] },
  birddog: { name: 'Bird dogs', how: 'On hands and knees. Reach one arm and the opposite leg out long, then swap.', easy: 'Lift only the leg.', poses: [_FOURS, '70,38 62,42 42,43 / 72,39 82,36 / 29,42 15,41 / 62,52 62,63 / 42,62 28,62'] },
  pike: { name: 'Pike push-ups', how: 'Hips high, like an upside-down V. Lower the top of your head, then press up.', easy: 'Hold the V shape without bending your arms.', poses: ['64,53 60,46 43,30 / 66,54 72,63 / 35,46 27,62', '71,58 64,53 44,33 / 75,54 72,63 / 35,48 27,62'] },
  dip: { name: 'Chair dips', how: 'Hands on a sturdy chair against a wall. Bend your elbows to lower, then press up.', easy: 'Bend your knees more and lower less.', prop: 'chair', poses: ['42,19 41,27 43,45 / 37,35 36,44 / 57,48 60,63', '42,28 41,36 44,55 / 30,37 36,44 / 57,48 60,63'] },
  wallsit: { name: 'Wall sit', how: 'Back flat on the wall, thighs level with the floor. Hold.', easy: 'Slide up the wall a little.', prop: 'wall', poses: ['42,21 40,29 40,49 / 45,38 51,46 / 56,49 56,63'] },
  sidelunge: { name: 'Side lunges', how: 'Feet wide. Sit into one leg and keep the other straight. Swap each time.', easy: 'Make the step and the bend smaller.', poses: ['50,14 50,22 50,41 / 45,30 50,34 / 41,52 32,63 / 55,30 50,34 / 59,52 68,63', '43,23 42,31 38,49 / 41,41 49,41 / 27,51 32,63 / 50,38 49,41 / 53,56 68,63'] },
  jacks: { name: 'Star jumps', how: 'Jump your feet wide as your arms go up, then back in.', easy: 'Step out to one side at a time.', quick: true, poses: ['50,12 50,20 50,39 / 45,29 45,38 / 48,51 48,63 / 55,29 55,38 / 52,51 52,63', '50,12 50,20 50,39 / 41,14 45,5 / 43,51 36,62 / 59,14 55,5 / 57,51 64,62'] },
  knees: { name: 'High knees', how: 'Run on the spot and bring each knee up to hip height.', easy: 'March instead of running.', quick: true, poses: ['50,12 50,20 50,39 / 43,28 50,33 / 62,40 60,53 / 57,28 63,21 / 50,51 48,63', '50,12 50,20 50,39 / 57,28 63,21 / 50,51 48,63 / 43,28 50,33 / 62,40 60,53'] },
  thrust: { name: 'Squat thrusts', how: 'Hands down, step or jump your feet back to a plank, then return and stand.', easy: 'Step back one foot at a time.', poses: ['50,12 50,20 50,39 / 54,12 55,3 / 51,51 50,63', _PLANK] },
  bear: { name: 'Bear hold', how: 'On hands and toes, knees just off the floor. Back flat, keep breathing.', easy: 'Tap your knees down whenever you need to.', poses: ['70,40 62,43 41,44 / 62,53 62,63 / 46,56 33,62'] },
  bearwalk: { name: 'Bear walks', how: 'Hands and feet, knees low. Walk forward and back like a bear.', easy: 'Let your knees touch the floor.', poses: ['70,40 62,43 41,44 / 66,53 70,63 / 48,55 38,62 / 59,53 55,63 / 42,57 29,62', '70,40 62,43 41,44 / 59,53 55,63 / 42,57 29,62 / 66,53 70,63 / 48,55 38,62'] },
  legraise: { name: 'Leg lowers', how: 'On your back, legs up. Lower them slowly, only as far as your back stays flat.', easy: 'Bend your knees, or lower one leg at a time.', poses: [_BACK + ' / 37,62 46,62 / 50,48 52,35', _BACK + ' / 37,62 46,62 / 61,57 74,54'] },
  inchworm: { name: 'Walk-outs', how: 'Fold down, walk your hands out to a plank, walk them back and stand.', easy: 'Bend your knees as much as you like.', poses: ['41,56 36,49 24,35 / 39,56 40,63 / 23,49 21,62', _PLANK] },
  hinge: { name: 'Hip hinges', how: 'Hands on hips, soft knees. Push your hips back with a long back, then stand.', easy: 'Do it with your back to a wall and tap it with your bottom.', poses: ['50,12 50,20 50,39 / 43,29 50,37 / 51,51 50,63', '68,27 60,30 42,38 / 50,41 43,38 / 50,50 50,63'] },
  // Warm-up and stretches
  march: { name: 'March on the spot', how: 'Easy pace. Swing your arms and breathe.', poses: ['50,12 50,20 50,39 / 44,28 49,35 / 60,44 58,57 / 56,28 62,23 / 50,51 49,63', '50,12 50,20 50,39 / 56,28 62,23 / 50,51 49,63 / 44,28 49,35 / 60,44 58,57'] },
  reach: { name: 'Reach and drop', how: 'Reach both arms overhead, then let them float down.', poses: [_UP, '50,12 50,20 50,39 / 54,11 55,2 / 51,51 50,63'] },
  fold: { name: 'Hamstring stretch', how: 'Soft knees. Hang forward and let your head go heavy.', poses: ['64,55 60,48 47,36 / 60,54 58,61 / 51,49 50,63'] },
  child: { name: 'Child\u2019s pose', how: 'Sit back on your heels, arms long, forehead down. Slow breaths.', poses: ['62,58 55,56 35,53 / 64,61 74,62 / 49,61 35,62'] },
  cobra: { name: 'Chest and belly stretch', how: 'Hips down, press your chest up gently, shoulders away from your ears.', poses: ['68,37 63,44 45,60 / 65,54 63,62 / 32,62 19,62'] },
  quad: { name: 'Thigh stretch', how: 'Hold one foot behind you, knees together. Use a wall for balance.', sides: true, poses: ['50,12 50,20 50,39 / 44,29 40,41 / 50,51 50,63 / 59,24 68,24 / 50,51 40,43'] },
  knees2chest: { name: 'Knees to chest', how: 'On your back, hug your knees in and rock a little.', poses: ['19,60 28,61 47,60 / 36,53 45,50 / 41,48 53,51'] }
};

const WARMUP = ['march', 'reach', 'hinge', 'march', 'inchworm', 'squat'];        // 30 seconds each
const FIT_LEVELS = [[25, 'Easing in'], [35, 'Steady'], [45, 'Hard']];            // seconds of work in each minute
// id (letters only), name, what it is for, category, five moves, four stretches (30 seconds each)
const WORKOUTS = [
  { id: 'full', name: 'Full body', about: 'A bit of everything. Start here.', c: 'move', moves: ['squat', 'pushup', 'bridge', 'lunge', 'plank'], cool: ['fold', 'quad', 'cobra', 'child'] },
  { id: 'upper', name: 'Upper body', about: 'Chest, shoulders, arms and back.', c: 'move', moves: ['pushup', 'superman', 'dip', 'pike', 'side'], cool: ['reach', 'cobra', 'child', 'knees2chest'] },
  { id: 'legs', name: 'Strong legs', about: 'Thighs, hips and balance.', c: 'move', moves: ['squat', 'lunge', 'bridge', 'sidelunge', 'wallsit'], cool: ['quad', 'fold', 'child', 'knees2chest'] },
  { id: 'core', name: 'Solid middle', about: 'Belly and back, mostly on the floor.', c: 'move', moves: ['deadbug', 'plank', 'birddog', 'legraise', 'side'], cool: ['cobra', 'child', 'knees2chest', 'reach'] },
  { id: 'heart', name: 'Get puffed', about: 'Faster moves to lift your heart rate.', c: 'move', moves: ['jacks', 'squat', 'climber', 'knees', 'thrust'], cool: ['march', 'fold', 'quad', 'child'] },
  { id: 'loose', name: 'Loosen up', about: 'Gentle strength after a day of sitting.', c: 'move', moves: ['birddog', 'hinge', 'bridge', 'bear', 'inchworm'], cool: ['cobra', 'child', 'fold', 'knees2chest'] },
  { id: 'kid', name: 'Workout with {kid}', about: 'Take turns to choose the pace. Silly noises count.', c: 'family', also: ['move'], moves: ['jacks', 'bearwalk', 'squat', 'superman', 'knees'], cool: ['reach', 'fold', 'cobra', 'child'] }
];
