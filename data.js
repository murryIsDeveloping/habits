// Everything in this file is safe to edit: change the wording, add lines, change the XP.
// After an edit, also change the cache name at the top of sw.js so phones pick up the new version.
//
// NAMES     {kid} {partner} {dog} are filled in by the app from the names typed on the phone.
//           Never write real names here: this file is public.
// XP        10 small, 20 medium, 30 big, 40 huge.
// OPTIONS   the last { } on a line, always optional:
//   kid:  'any', 'little' (0-4), 'kid' (5-10), 'teen' (11+), or several with spaces between.
//         With no age chosen in the app, only 'any' lines and lines without kid are shown.
//   when: 'work' suits a workday, 'weekend' suits a day off. Missing means either.
//   also: other areas that get credit for the same act. XP is paid once.
//   p:    time of day for a habit: 'am', 'day' or 'pm'. Missing means any time.
//   n:    how many taps finish a habit, such as 6 glasses of water.

// Used when a name is left blank.
const FALLBACK = { kid: 'my daughter', partner: 'my partner', dog: 'the dog' };

// AREAS OF LIFE. Names and colours can change. Keep the short ids, because saved progress uses them.
const CATS = {
  family:  { name: 'Family',  color: '#c93f86', icon: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-1.5a6 6 0 0 1 10-4.4"/><circle cx="17" cy="13" r="2"/><path d="M13.5 20a3.5 3.5 0 0 1 7 0"/>' },
  partner: { name: 'Partner', color: '#b01e46', icon: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>' },
  dog:     { name: 'Dog',     color: '#66750f', icon: '<circle cx="5.5" cy="11" r="1.8"/><circle cx="9.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18.5" cy="11" r="1.8"/><path d="M12 11c-2.5 0-5 3-5 5.5a2.5 2.5 0 0 0 3.5 2.2c1-.4 2-.4 3 0A2.5 2.5 0 0 0 17 16.5C17 14 14.5 11 12 11z"/>' },
  move:    { name: 'Move',    color: '#d9482f', icon: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>' },
  health:  { name: 'Health',  color: '#1f8757', icon: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>' },
  mind:    { name: 'Mind',    color: '#3d62dd', icon: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>' },
  calm:    { name: 'Calm',    color: '#7452cc', icon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z"/>' },
  home:    { name: 'Home',    color: '#96650f', icon: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>' },
  friends: { name: 'Friends', color: '#bf5a12', icon: '<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z"/>' },
  work:    { name: 'Work and money', color: '#4f5d75', icon: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>' },
  explore: { name: 'Explore', color: '#0c7c8c', icon: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>' }
};

const ALL = [0, 1, 2, 3, 4, 5, 6]; // days of the week, 0 = Sunday
const WORKDAYS = [1, 2, 3, 4, 5];
const WEEKEND = [0, 6];

// HABITS OFFERED AT SETUP
// [title, area, XP, days, ticked by default (1 or 0), two-minute version, options]
// g is the heading it sits under on the setup screen.
const STARTERS = [
  // My daughter
  ['Play with {kid}, phone away', 'family', 20, ALL, 1, 'Give {kid} two minutes of full attention, her pick', { g: 'My daughter', kid: 'any', p: 'pm' }],
  ['Read with {kid} at bedtime', 'family', 20, ALL, 0, 'Read {kid} one page or one short poem', { g: 'My daughter', kid: 'little kid', also: ['mind'], p: 'pm' }],
  ['Ask {kid} about her day and just listen', 'family', 10, ALL, 0, 'Ask {kid} for the best bit of her day', { g: 'My daughter', kid: 'kid teen', p: 'pm' }],
  ['Eat dinner together with no screens', 'family', 20, ALL, 0, 'Put the phones away for the first two minutes of dinner', { g: 'My daughter', kid: 'any', also: ['partner'], p: 'pm' }],
  ['Tell {kid} one thing I loved about today at bedtime', 'family', 10, ALL, 0, 'Give {kid} a proper goodnight hug', { g: 'My daughter', kid: 'any', p: 'pm' }],
  // My partner
  ['Spend ten minutes with {partner}, no screens', 'partner', 20, ALL, 1, 'Give {partner} a proper hug and ask one real question', { g: 'My partner', p: 'pm' }],
  ['Do one thing that makes life easier for {partner}', 'partner', 10, ALL, 0, 'Make {partner} a drink without being asked', { g: 'My partner' }],
  ['Thank {partner} for one specific thing', 'partner', 10, ALL, 0, 'Text {partner} one thing I noticed and liked', { g: 'My partner' }],
  ['Go over the week ahead with {partner}', 'partner', 20, [0], 0, 'Ask {partner} which day this week looks hardest', { g: 'My partner', also: ['home'], p: 'pm' }],
  // The dog
  ['Take {dog} for a proper walk', 'dog', 20, ALL, 1, 'Take {dog} out for a quick sniff around', { g: 'The dog', also: ['move'], p: 'am' }],
  ['Play or train with {dog} for ten minutes', 'dog', 10, ALL, 0, 'Practise one sit or stay with {dog}', { g: 'The dog', p: 'day' }],
  ['Brush {dog} and check paws, ears and teeth', 'dog', 10, [0], 0, 'Give {dog} a quick brush and a look over', { g: 'The dog', p: 'day' }],
  // Body
  ['Exercise for 20 minutes', 'move', 30, ALL, 1, 'Do ten squats and ten push-ups', { g: 'Body', p: 'am' }],
  ['Do a strength session', 'move', 30, [1, 3, 5], 0, 'Do one good set of push-ups or squats', { g: 'Body', p: 'am' }],
  ['Get puffed: run, ride, row or swim', 'move', 30, [2, 6], 0, 'Jog on the spot for two minutes', { g: 'Body', p: 'am' }],
  ['Stretch hips, back and shoulders for five minutes', 'move', 10, ALL, 0, 'Stretch whatever feels tightest', { g: 'Body', p: 'am' }],
  ['Eat a proper home-cooked meal', 'health', 20, ALL, 0, 'Add a piece of fruit or veg to whatever I am eating', { g: 'Body', p: 'pm' }],
  ['Drink 6 glasses of water', 'health', 10, ALL, 1, 'Drink one full glass of water now', { g: 'Body', p: 'day', n: 6 }],
  ['Have an alcohol-free day', 'health', 10, [1, 2, 3, 4], 0, 'Pour something alcohol-free first', { g: 'Body', p: 'pm' }],
  // Rest and head
  ['Be in bed on time', 'health', 20, ALL, 1, 'Set an alarm for bedtime and dim the lights', { g: 'Rest and head', p: 'pm' }],
  ['Keep my phone out of the bedroom', 'calm', 20, ALL, 0, 'Put my phone on charge across the room', { g: 'Rest and head', p: 'pm' }],
  ['Sit quietly for five minutes', 'calm', 10, ALL, 0, 'Take ten slow breaths', { g: 'Rest and head' }],
  ['Write down three good things', 'calm', 10, ALL, 0, 'Name one good thing from today out loud', { g: 'Rest and head', p: 'pm' }],
  ['Read 10 pages', 'mind', 20, ALL, 1, 'Read one page', { g: 'Rest and head', p: 'pm' }],
  ['Practise a skill or hobby', 'mind', 20, ALL, 0, 'Pick it up for two minutes', { g: 'Rest and head' }],
  // Work and money
  ['Finish work on time and leave it there', 'work', 20, WORKDAYS, 1, 'Write down the first job for tomorrow, then stop', { g: 'Work and money', when: 'work', p: 'day' }],
  ['Do the most important job first', 'work', 20, WORKDAYS, 0, 'Spend two minutes starting the job I am avoiding', { g: 'Work and money', when: 'work', p: 'am' }],
  ['Take a real break in the middle of the workday', 'work', 10, WORKDAYS, 0, 'Step away from work for two minutes of fresh air', { g: 'Work and money', when: 'work', also: ['calm'], p: 'day' }],
  ['Look over the spending from this week', 'work', 10, [0], 0, 'Check one bank balance', { g: 'Work and money', p: 'day' }],
  // Home and mates
  ['Message or ring a mate', 'friends', 10, [3, 6], 0, 'Send one mate a photo or a joke', { g: 'Home and mates', p: 'day' }],
  ['Tidy one small area', 'home', 10, ALL, 0, 'Put five things back where they live', { g: 'Home and mates' }],
  ['Get tomorrow morning ready tonight', 'home', 10, [0, 1, 2, 3, 4], 0, 'Lay out clothes or pack one bag', { g: 'Home and mates', when: 'work', p: 'pm' }],
  ['Get everyone out of the house for an outing', 'explore', 30, WEEKEND, 0, 'Step outside together and pick a plan for next time', { g: 'Home and mates', kid: 'any', when: 'weekend', also: ['family', 'partner'], p: 'day' }]
];

// IDEAS
// [title, area, XP, time, options]   time: q = quick, h = about an hour, d = half a day or more
const IDEAS = [
  // My daughter: any age
  ['Let {kid} choose the whole afternoon', 'family', 30, 'd', { kid: 'any', when: 'weekend' }],
  ['Have a living-room dance party with {kid}', 'family', 10, 'q', { kid: 'any', also: ['move'] }],
  ['Take {kid} out for breakfast, just the two of us', 'family', 30, 'h', { kid: 'any', when: 'weekend' }],
  ['Look through old family photos with {kid}', 'family', 10, 'q', { kid: 'any' }],
  ['Bake something with {kid} and eat it warm', 'family', 20, 'h', { kid: 'any' }],
  ['Write down something funny {kid} said or did', 'family', 10, 'q', { kid: 'any', when: 'work' }],
  ['Film one ordinary minute of life with {kid}', 'family', 10, 'q', { kid: 'any' }],
  ['Lie on the grass with {kid} and find shapes in the clouds', 'family', 10, 'q', { kid: 'any', also: ['calm'] }],
  ['Take a photo with {kid} that has me in it', 'family', 10, 'q', { kid: 'any' }],
  ['Make {kid} a breakfast with a face on it', 'family', 10, 'q', { kid: 'any' }],
  ['Give {partner} a morning off and take {kid} out', 'family', 40, 'd', { kid: 'any', when: 'weekend', also: ['partner'] }],
  // Little, 0 to 4
  ['Build a cushion mountain for {kid} to climb', 'family', 10, 'q', { kid: 'little', also: ['move'] }],
  ['Turn a cardboard box into a car or a boat with {kid}', 'family', 20, 'h', { kid: 'little kid' }],
  ['Read {kid} the same book again, with new voices', 'family', 10, 'q', { kid: 'little', also: ['mind'] }],
  ['Run {kid} a bath with cups, boats and no rush', 'family', 10, 'q', { kid: 'little', when: 'work' }],
  ['Go for a walk at the speed {kid} wants to go', 'family', 20, 'h', { kid: 'little', also: ['calm'] }],
  ['Splash in puddles or a tub of water with {kid}', 'family', 20, 'q', { kid: 'little' }],
  ['Take {kid} to the playground and actually play', 'family', 20, 'h', { kid: 'little kid', also: ['move'] }],
  ['Sing {kid} a song I loved as a kid', 'family', 10, 'q', { kid: 'little' }],
  // Kid, 5 to 10
  ['Build a blanket fort with {kid} and eat a snack inside it', 'family', 20, 'h', { kid: 'little kid' }],
  ['Make a treasure hunt around the house for {kid}', 'family', 20, 'h', { kid: 'kid' }],
  ['Take turns drawing portraits with {kid}', 'family', 10, 'q', { kid: 'kid teen' }],
  ['Play a board game with {kid}, best of three', 'family', 20, 'h', { kid: 'kid teen' }],
  ['Teach {kid} to ride, climb or throw something', 'family', 30, 'h', { kid: 'kid', also: ['move'] }],
  ['Make a comic with {kid} about our family', 'family', 20, 'h', { kid: 'kid', also: ['mind'] }],
  ['Do a kitchen science experiment with {kid}', 'family', 20, 'h', { kid: 'kid', also: ['mind'] }],
  ['Leave a note for {kid} in her bag', 'family', 10, 'q', { kid: 'kid teen', when: 'work' }],
  ['Fix something with {kid} and let her hold the tools', 'family', 20, 'h', { kid: 'kid teen', also: ['home'] }],
  ['Tell {kid} a story from when I was her age', 'family', 10, 'q', { kid: 'kid teen' }],
  ['Kick a ball around with {kid} until one of us gives up', 'family', 20, 'h', { kid: 'kid teen', also: ['move'] }],
  // Teen, 11 and up
  ['Drive {kid} somewhere and let her run the music', 'family', 20, 'h', { kid: 'teen' }],
  ['Ask {kid} to teach me a game she likes', 'family', 20, 'h', { kid: 'teen', also: ['mind'] }],
  ['Cook dinner with {kid} from a recipe she picks', 'family', 20, 'h', { kid: 'teen', also: ['health'] }],
  ['Swap three songs with {kid} and listen to all six', 'family', 10, 'q', { kid: 'teen' }],
  ['Go for a late snack run with {kid}', 'family', 20, 'q', { kid: 'teen' }],
  ['Ask {kid} for her opinion on something I am deciding', 'family', 10, 'q', { kid: 'teen', when: 'work' }],
  ['Watch the first episode of a show {kid} loves', 'family', 20, 'h', { kid: 'teen' }],
  ['Show {kid} how to change a tyre or cook one good meal', 'family', 30, 'h', { kid: 'teen' }],

  // My partner
  ['Book a sitter and plan a night out with {partner}', 'partner', 30, 'q', { when: 'work' }],
  ['Have a date at home with {partner} after bedtime', 'partner', 20, 'h', { when: 'work' }],
  ['Ask {partner} what would help most this week, then do it', 'partner', 30, 'h'],
  ['Give {partner} two hours completely off duty', 'partner', 30, 'h', { when: 'weekend' }],
  ['Take over the job {partner} likes least today', 'partner', 20, 'h'],
  ['Send {partner} a message that is not about logistics', 'partner', 10, 'q', { when: 'work' }],
  ['Cook the meal {partner} would order at a restaurant', 'partner', 30, 'h', { also: ['health'] }],
  ['Find a photo from our early days and send it to {partner}', 'partner', 10, 'q', { when: 'work' }],
  ['Go for a walk with {partner} and leave both phones behind', 'partner', 20, 'h', { also: ['move', 'calm'] }],
  ['Ask {partner} about a dream we have not talked about lately', 'partner', 20, 'q'],
  ['Give {partner} a shoulder rub with nothing expected back', 'partner', 10, 'q'],
  ['Say sorry to {partner} for something small I let slide', 'partner', 20, 'q'],
  ['Bring home a small treat {partner} loves', 'partner', 10, 'q', { when: 'work' }],
  ['Write {partner} a short letter by hand', 'partner', 20, 'q'],
  ['Play a two-player game with {partner} instead of scrolling', 'partner', 20, 'h', { when: 'work' }],
  ['Have a lunch date with {partner} on a workday', 'partner', 30, 'h', { when: 'work', also: ['work'] }],

  // The dog
  ['Take {dog} somewhere new to sniff', 'dog', 20, 'h', { also: ['explore'] }],
  ['Let {dog} choose every turn on the walk', 'dog', 20, 'h', { also: ['calm'] }],
  ['Teach {dog} one new trick', 'dog', 20, 'q'],
  ['Hide treats around the house for {dog} to find', 'dog', 10, 'q', { when: 'work' }],
  ['Wash {dog} and dry off with plenty of old towels', 'dog', 20, 'h'],
  ['Clean the bed, bowls and toys that belong to {dog}', 'dog', 10, 'q', { also: ['home'] }],
  ['Check when {dog} is next due for the vet', 'dog', 10, 'q', { when: 'work' }],
  ['Check the tag and microchip details for {dog}', 'dog', 10, 'q', { when: 'work' }],
  ['Take {dog} for a run, or a walk with a few fast bits', 'dog', 30, 'h', { also: ['move'] }],
  ['Practise coming when called with {dog}', 'dog', 10, 'q'],
  ['Arrange for {dog} to play with a dog friend', 'dog', 20, 'h', { also: ['friends'] }],
  ['Sit on the floor with {dog} for ten quiet minutes', 'dog', 10, 'q', { when: 'work', also: ['calm'] }],
  ['Walk {dog} with {kid} and swap best bits of the day', 'dog', 20, 'h', { kid: 'kid teen', also: ['family', 'move'] }],
  ['Walk {dog} with {kid} and count every bird we see', 'dog', 20, 'h', { kid: 'little kid', also: ['family', 'explore'] }],
  ['Help {kid} teach {dog} a trick', 'dog', 20, 'q', { kid: 'kid teen', also: ['family'] }],
  ['Take {partner} and {dog} out for coffee', 'dog', 20, 'h', { when: 'weekend', also: ['partner'] }],
  ['Ring a mate while walking {dog}', 'dog', 20, 'q', { when: 'work', also: ['friends', 'move'] }],
  ['Take {dog}, {kid} and a ball to the park', 'dog', 30, 'h', { kid: 'any', also: ['family', 'move'] }],

  // Move
  ['Go for a run, any distance', 'move', 30, 'h'],
  ['Go for a swim', 'move', 30, 'h'],
  ['Ride a bike somewhere instead of driving', 'move', 30, 'h'],
  ['Do 50 push-ups across the day', 'move', 20, 'q', { when: 'work' }],
  ['Do three rounds of squats, push-ups and planks', 'move', 20, 'q', { when: 'work' }],
  ['Follow a yoga or mobility video', 'move', 20, 'h', { also: ['calm'] }],
  ['Take a ten-minute walk after dinner', 'move', 10, 'q', { when: 'work' }],
  ['Try a workout class I have never done', 'move', 40, 'h'],
  ['Take the stairs all day', 'move', 10, 'q', { when: 'work' }],
  ['Carry something heavy for 100 metres, twice', 'move', 20, 'q'],
  ['Find a hill and walk up it five times', 'move', 30, 'h'],
  ['Join a casual game of football, basketball or touch', 'move', 40, 'h', { also: ['friends'] }],
  ['Stand up and stretch between work tasks all day', 'move', 10, 'q', { when: 'work' }],
  ['Train with {kid} as the coach calling the moves', 'move', 20, 'q', { kid: 'kid', also: ['family'] }],
  ['Do a workout with {partner}', 'move', 30, 'h', { also: ['partner'] }],

  // Health: ordinary upkeep, common advice only
  ['Book a routine check-up with the GP', 'health', 30, 'q', { when: 'work' }],
  ['Book the dentist', 'health', 20, 'q', { when: 'work' }],
  ['Book an eye test if it has been a couple of years', 'health', 20, 'q', { when: 'work' }],
  ['Ask at the pharmacy about a blood pressure check', 'health', 20, 'q'],
  ['Look over my skin and get anything new or changed checked', 'health', 20, 'q'],
  ['Do a self-check in the shower and book the GP if unsure', 'health', 10, 'q'],
  ['Ask a relative about our family health history', 'health', 20, 'q', { also: ['friends'] }],
  ['Check whether any vaccinations are due', 'health', 10, 'q', { when: 'work' }],
  ['Get someone to look at the ache I keep ignoring', 'health', 30, 'q'],
  ['Cook a recipe I have never made', 'health', 30, 'h'],
  ['Prep healthy lunches for the workweek', 'health', 30, 'h', { when: 'weekend', also: ['work'] }],
  ['Cook double and freeze half for a rough night', 'health', 20, 'h', { also: ['home'] }],
  ['Put sunscreen by the front door and use it', 'health', 10, 'q'],
  ['Floss tonight', 'health', 10, 'q'],
  ['Have my last coffee before lunch', 'health', 10, 'q', { when: 'work' }],
  ['Go to bed an hour earlier tonight', 'health', 20, 'q'],
  ['Get ten minutes of morning light', 'health', 10, 'q'],

  // Mind
  ['Visit the library with {kid} and both borrow something', 'mind', 20, 'h', { kid: 'any', also: ['family'] }],
  ['Swap my social apps for a book app today', 'mind', 20, 'd'],
  ['Read a long article all the way through', 'mind', 10, 'q'],
  ['Listen to an album start to finish', 'mind', 20, 'h'],
  ['Listen to an audiobook on the way to work', 'mind', 10, 'q', { when: 'work' }],
  ['Watch a documentary on something I know nothing about', 'mind', 20, 'h'],
  ['Pick up an instrument for 20 minutes', 'mind', 20, 'q'],
  ['Learn one card trick and show {kid}', 'mind', 20, 'h', { kid: 'kid teen', also: ['family'] }],
  ['Ask a mate for the best book they have read lately', 'mind', 10, 'q', { also: ['friends'] }],
  ['Learn 20 words of a language I would like to speak', 'mind', 20, 'q'],

  // Calm
  ['Drink a coffee without looking at a screen', 'calm', 10, 'q', { when: 'work' }],
  ['Leave my phone in a drawer for two hours', 'calm', 30, 'h', { when: 'weekend' }],
  ['Sit in the car for one quiet minute before going in', 'calm', 10, 'q', { when: 'work' }],
  ['Write down what is on my mind and shut the notebook', 'calm', 10, 'q'],
  ['Tell someone honestly how I have been going', 'calm', 30, 'q', { also: ['friends'] }],
  ['Book a chat with a GP or counsellor if things feel heavy', 'calm', 30, 'q', { also: ['health'] }],
  ['Turn off notifications for three apps', 'calm', 10, 'q'],
  ['Watch the sunset with whoever is around', 'calm', 20, 'q'],
  ['Have a long shower or bath with no rush', 'calm', 10, 'q'],
  ['Have a nap without feeling guilty', 'calm', 10, 'q', { when: 'weekend' }],
  ['Spend an hour on something just because I enjoy it', 'calm', 20, 'h'],
  ['Say no to one thing I do not have room for', 'calm', 20, 'q', { also: ['work'] }],

  // Work and money
  ['Block out family time in my work calendar', 'work', 20, 'q', { when: 'work', also: ['family'] }],
  ['Take work email or chat off my phone for the weekend', 'work', 30, 'q', { when: 'weekend', also: ['calm'] }],
  ['Write down five things I have done well at work this year', 'work', 20, 'q', { when: 'work' }],
  ['Update my CV with the last year of work', 'work', 30, 'h'],
  ['Ask someone I respect how they got where they are', 'work', 20, 'q', { when: 'work' }],
  ['Spend half an hour learning something useful for work', 'work', 20, 'h', { when: 'work' }],
  ['Thank someone at work for something specific', 'work', 10, 'q', { when: 'work' }],
  ['Book a proper day off', 'work', 20, 'q', { when: 'work' }],
  ['Cancel a subscription nobody uses', 'work', 20, 'q'],
  ['Ring one provider and ask for a better price', 'work', 30, 'h'],
  ['Set up a small automatic transfer into savings', 'work', 30, 'q'],
  ['Check my super or pension and what it costs in fees', 'work', 20, 'q'],
  ['Have a relaxed money chat with {partner}', 'work', 30, 'h', { also: ['partner'] }],
  ['Start a will, or check the one I have still fits', 'work', 40, 'h', { also: ['family'] }],
  ['Take lunch from home and bank the difference', 'work', 10, 'q', { when: 'work', also: ['health'] }],

  // Home
  ['Clear out one drawer', 'home', 10, 'q'],
  ['Fix the thing that has been annoying everyone', 'home', 30, 'h'],
  ['Fill a bag to donate', 'home', 20, 'h'],
  ['Plant something with {kid} and give her the watering job', 'home', 20, 'h', { kid: 'any', also: ['family'] }],
  ['Change the sheets and air the bedroom', 'home', 10, 'q'],
  ['Clean out the car, including under the seats', 'home', 20, 'h'],
  ['Print a family photo and put it on the wall', 'home', 20, 'h', { also: ['family'] }],
  ['Test the smoke alarms', 'home', 10, 'q'],
  ['Do a ten-minute tidy with everyone and loud music', 'home', 10, 'q', { kid: 'any', also: ['family'] }],
  ['Check the first aid kit and replace what is missing', 'home', 20, 'q'],

  // Mates and people
  ['Ring a mate I have not spoken to in months', 'friends', 20, 'q'],
  ['Put a date in the calendar with a mate, not just "soon"', 'friends', 20, 'q', { when: 'work' }],
  ['Invite another family over for an easy meal', 'friends', 30, 'd', { when: 'weekend', also: ['family'] }],
  ['Ask a mate how life is really going, then ask again', 'friends', 20, 'q'],
  ['Go for a walk with a mate instead of a drink', 'friends', 20, 'h', { also: ['move'] }],
  ['Help a mate with a job around the house', 'friends', 30, 'd', { when: 'weekend' }],
  ['Say hello to another parent and learn a name', 'friends', 20, 'q'],
  ['Ring my parents or another relative', 'friends', 20, 'q'],
  ['Send a mate an old photo of us', 'friends', 10, 'q', { when: 'work' }],
  ['Volunteer for a couple of hours', 'friends', 40, 'd', { when: 'weekend' }],
  ['Take something baked to a neighbour with {kid}', 'friends', 20, 'q', { kid: 'any', also: ['family'] }],

  // Explore
  ['Walk a trail none of us have walked', 'explore', 40, 'd', { when: 'weekend', also: ['move'] }],
  ['Pack a picnic for everyone, including {dog}', 'explore', 30, 'd', { when: 'weekend', also: ['dog', 'family'] }],
  ['Spend a morning by the water with {kid}', 'explore', 30, 'd', { kid: 'any', when: 'weekend', also: ['family'] }],
  ['Visit a museum with {kid} and pick a favourite thing each', 'explore', 30, 'd', { kid: 'kid teen', when: 'weekend', also: ['family', 'mind'] }],
  ['Visit a farm, zoo or aquarium with {kid}', 'explore', 30, 'd', { kid: 'little kid', when: 'weekend', also: ['family'] }],
  ['Take {kid} to a weekend market with a little money to spend', 'explore', 20, 'h', { kid: 'kid teen', when: 'weekend', also: ['family'] }],
  ['Drive to a town we have never stopped in', 'explore', 40, 'd', { when: 'weekend' }],
  ['Go stargazing with a blanket and a hot drink', 'explore', 20, 'h'],
  ['Take {kid} fishing, camping or paddling', 'explore', 40, 'd', { kid: 'kid teen', when: 'weekend', also: ['family'] }],
  ['Try a cuisine none of us have eaten', 'explore', 20, 'h'],
  ['Take a different way home', 'explore', 10, 'q', { when: 'work' }],
  ['Get up for the sunrise with {dog}', 'explore', 30, 'h', { also: ['dog', 'calm'] }]
];

// GOAL IDEAS
// [title, category, how many, XP when finished, options]
const GOAL_IDEAS = [
  ['Have 10 one-on-one days with {kid}', 'family', 10, 400, { kid: 'any' }],
  ['Write {kid} a letter for when she is older', 'family', 1, 100, { kid: 'any' }],
  ['Read 20 books with {kid}', 'family', 20, 200, { kid: 'little kid' }],
  ['Finish a chapter book series with {kid}', 'family', 1, 400, { kid: 'kid' }],
  ['Cook 6 dinners with {kid} in charge', 'family', 6, 200, { kid: 'teen' }],
  ['Go on 12 dates with {partner}', 'partner', 12, 400],
  ['Take a weekend away with {partner}', 'partner', 1, 200],
  ['Walk {dog} in 10 new places', 'dog', 10, 200],
  ['Teach {dog} 5 tricks', 'dog', 5, 200],
  ['Run 5 km without stopping', 'move', 1, 200],
  ['Do 50 strength sessions', 'move', 50, 400],
  ['Do 20 push-ups in a row', 'move', 1, 100],
  ['Get up to date with GP, dentist and eye test', 'health', 3, 200],
  ['Learn to cook 5 new dinners', 'health', 5, 200],
  ['Have 30 nights in bed on time', 'health', 30, 200],
  ['Read 12 books', 'mind', 12, 400],
  ['Do 30 phone-free dinners', 'calm', 30, 200],
  ['Finish work on time 40 times', 'work', 40, 200],
  ['Build up one month of expenses in savings', 'work', 1, 400],
  ['Catch up with 10 old mates in person', 'friends', 10, 400],
  ['Start a regular thing with mates and keep it going 6 times', 'friends', 6, 400],
  ['Declutter every room', 'home', 6, 200],
  ['Finish 3 jobs around the house I keep putting off', 'home', 3, 200],
  ['Walk 6 new trails', 'explore', 6, 200],
  ['Take {kid} camping, even if it is in the backyard', 'explore', 1, 200, { kid: 'kid teen' }]
];

// DAILY QUESTS: small, surprising, finished today. Three are offered each day from three areas.
// Quick ideas from the list above join in, so nothing repeats within two weeks.
// [title, area, XP, options]
const QUESTS = [
  ['Make {kid} laugh until she gets the giggles', 'family', 10, { kid: 'any' }],
  ['Say yes to the next game {kid} asks for', 'family', 20, { kid: 'little kid' }],
  ['Ask {kid} to rate her day out of ten, and why', 'family', 10, { kid: 'kid teen' }],
  ['Tell {kid} one thing she is getting good at', 'family', 10, { kid: 'any' }],
  ['Send {kid} a silly photo', 'family', 10, { kid: 'teen', when: 'work' }],
  ['Hop, crawl or gallop to the bathroom with {kid}', 'family', 10, { kid: 'little' }],
  ['Invent a secret handshake with {kid}', 'family', 10, { kid: 'kid' }],
  ['Kiss {partner} hello before doing anything else', 'partner', 10],
  ['Ask {partner} a question I do not know the answer to', 'partner', 10],
  ['Do a job {partner} was about to do', 'partner', 20],
  ['Compliment {partner} in front of someone else', 'partner', 10],
  ['Take a photo with {partner} today', 'partner', 10],
  ['Teach {dog} to touch my hand on cue', 'dog', 10],
  ['Give {dog} five extra minutes to sniff', 'dog', 10],
  ['Play tug or fetch with {dog} before work', 'dog', 10, { when: 'work' }],
  ['Take a portrait of {dog} worth framing', 'dog', 10],
  ['Do ten push-ups before the first coffee', 'move', 10],
  ['Hold a plank for one whole song chorus', 'move', 10],
  ['Balance on one leg while brushing my teeth', 'move', 10],
  ['Park further away, or get off a stop early', 'move', 10, { when: 'work' }],
  ['Do squats until the kettle boils', 'move', 10],
  ['Eat three different colours of fruit or veg today', 'health', 10],
  ['Drink a glass of water before the first coffee', 'health', 10],
  ['Get outside within an hour of waking up', 'health', 10],
  ['Swap one snack for a piece of fruit', 'health', 10, { when: 'work' }],
  ['Read two pages before picking up my phone', 'mind', 10],
  ['Learn one odd fact and tell it at dinner', 'mind', 10],
  ['Look up one thing I have always pretended to know', 'mind', 10],
  ['Leave my phone in another room for one hour', 'calm', 20],
  ['Eat one meal with no phone, TV or laptop', 'calm', 10],
  ['Take five slow breaths before walking in the door', 'calm', 10, { when: 'work' }],
  ['Finish the smallest job I have been avoiding at work', 'work', 20, { when: 'work' }],
  ['Leave work without checking messages one last time', 'work', 20, { when: 'work' }],
  ['Have a no-spend day', 'work', 20],
  ['Send a voice message to a mate', 'friends', 10],
  ['Suggest an actual day and time to a mate', 'friends', 20],
  ['Learn the name of someone I see all the time', 'friends', 20],
  ['Tidy for the length of one song', 'home', 10],
  ['Throw out ten things', 'home', 10],
  ['Fix one tiny thing with a screwdriver or glue', 'home', 20],
  ['Walk down a street I have never been down', 'explore', 20],
  ['Find something older than me and take a photo of it', 'explore', 10]
];

// WEEKLY CHALLENGES: you pick one of three each week.
// [title, area, how many, XP when finished, options]
// track:  'tap'     you add one by hand
//         'days:x'  counts itself: different days this week with something ticked in area x
//         'areas'   counts itself: different areas ticked this week
// For the ones that count themselves, the number in the title moves a little to suit your usual week.
const WEEKLY = [
  ['Do something with {kid} on 5 different days', 'family', 5, 100, { track: 'days:family', kid: 'any' }],
  ['Have 4 dinners with every phone out of reach', 'calm', 4, 100, { track: 'tap', also: ['family', 'partner'] }],
  ['Do something for or with {partner} on 5 different days', 'partner', 5, 100, { track: 'days:partner' }],
  ['Give {dog} 3 walks somewhere other than the usual loop', 'dog', 3, 100, { track: 'tap', also: ['explore'] }],
  ['Move on 5 different days, however small', 'move', 5, 100, { track: 'days:move' }],
  ['Do 100 push-ups over the week, in sets of 10', 'move', 10, 100, { track: 'tap' }],
  ['Get to bed on time 5 nights', 'health', 5, 100, { track: 'tap', like: /\bbed on time\b/i }],
  ['Read on 5 different days, even one page', 'mind', 5, 100, { track: 'tap', like: /\bread\b/i }],
  ['Finish work on time 3 days this week', 'work', 3, 100, { track: 'tap', like: /\bwork on time\b/i }],
  ['Reach out to 3 different mates', 'friends', 3, 100, { track: 'tap' }],
  ['Clear 5 small spots around the house', 'home', 5, 100, { track: 'tap' }],
  ['Tick something in 7 different areas of life', 'explore', 7, 100, { track: 'areas' }]
];

// ADVENTURES: steps done in order over weeks. They never expire, and two can run at once.
// bonus is paid on top of the step XP. steps: [title, XP]. Keep the ids, because saved progress uses them.
const ADVENTURES = [
  { id: 'five-dates', name: 'Five dates', c: 'partner', bonus: 100, about: 'A run of dates with {partner}, from easy to memorable.', steps: [
    ['Have a date at home with {partner}, phones in a drawer', 20],
    ['Go back with {partner} to somewhere from our early days', 30],
    ['Try something with {partner} that neither of us has done', 40],
    ['Let {partner} plan a date and say yes to all of it', 30],
    ['Plan a surprise for {partner}, with the sitter already sorted', 40]] },
  { id: 'dog-map', name: 'The big sniff map', c: 'dog', bonus: 100, about: 'Five walks with {dog} off the usual loop.', steps: [
    ['Walk {dog} along streets we have never taken', 20],
    ['Take {dog} somewhere with water', 20],
    ['Take {dog} out for an early walk before anyone is about', 20],
    ['Take {dog} on a proper trail for at least an hour', 40],
    ['Invite someone along and show them the walk {dog} liked best', 30]] },
  { id: 'little-explorer', name: 'Little explorer', c: 'family', kid: 'little', bonus: 100, about: 'Small outings that feel huge to {kid}.', steps: [
    ['Collect leaves, sticks and stones with {kid}', 10],
    ['Take {kid} to watch trains, trucks, boats or planes', 20],
    ['Visit some animals with {kid}', 30],
    ['Have a picnic with {kid}, even on the living-room floor', 20],
    ['Print a photo from our outings and put it where {kid} can see it', 20]] },
  { id: 'workshop', name: 'The two-person workshop', c: 'family', kid: 'kid teen', bonus: 100, about: 'Build one real thing with {kid} from start to finish.', steps: [
    ['Pick something to build with {kid}, such as a birdhouse or a shelf', 10],
    ['Draw the plan with {kid} and write the shopping list', 10],
    ['Buy or scrounge the materials together', 20],
    ['Build it with {kid} and let her do the real jobs', 40],
    ['Paint or finish it with {kid} and both sign the bottom', 30]] },
  { id: 'her-turn', name: 'Her turn to teach', c: 'family', kid: 'teen', bonus: 100, about: 'Let {kid} be the expert for a change.', steps: [
    ['Ask {kid} to make me a playlist and listen to it all', 10],
    ['Play or watch something {kid} loves, on her terms', 20],
    ['Let {kid} teach me one thing she can do and I cannot', 30],
    ['Give {kid} a budget and let her plan a day out for us', 40],
    ['Tell {kid} what I learned from her', 20]] },
  { id: 'first-5k', name: 'Road to 5 km', c: 'move', bonus: 100, about: 'Repeat any step until it feels easy, then move on.', steps: [
    ['Walk briskly for 30 minutes', 20],
    ['Alternate one minute of jogging and two of walking, 8 times', 30],
    ['Alternate three minutes of jogging and one of walking, 6 times', 30],
    ['Jog for 10 minutes without stopping, twice, with a rest between', 30],
    ['Jog 3 km at a pace where I can still talk', 40],
    ['Cover 5 km, with {dog}, a mate or good music', 40]] },
  { id: 'service', name: 'The full service', c: 'health', bonus: 100, about: 'The car gets one every year. Routine bookings, nothing dramatic.', steps: [
    ['Book the GP and ask what checks make sense at my age', 30],
    ['Book the dentist', 20],
    ['Book an eye test, or note when the last one was', 20],
    ['Write down our family health history in one place', 20],
    ['Go to the appointments and put next year in the calendar', 40]] },
  { id: 'mates', name: 'Getting the band back together', c: 'friends', bonus: 100, about: 'Friendships survive on plans. Make a few.', steps: [
    ['Write a list of five mates I miss', 10],
    ['Message one of them with a real question', 10],
    ['Ring another one, even for five minutes', 20],
    ['Meet one of them in person', 30],
    ['Get three or more people in the same place', 40],
    ['Set the next date before everyone goes home', 20]] },
  { id: 'money', name: 'Money, sorted', c: 'work', bonus: 100, about: 'One short job at a time until it stops nagging.', steps: [
    ['List every account, loan and regular bill on one page', 30],
    ['Cancel or cut one regular cost', 20],
    ['Set up an automatic transfer to savings, any amount', 30],
    ['Check my super or pension, insurance and will are up to date', 30],
    ['Share the one-page list with {partner} over a coffee', 20]] },
  { id: 'phone-free', name: 'Taking the evenings back', c: 'calm', bonus: 100, about: 'Swap a bit of scrolling for something better.', steps: [
    ['Move the most tempting apps off my home screen', 10],
    ['Choose a place in the house where my phone sleeps', 10],
    ['Have one evening with my phone put away after dinner', 20],
    ['Fill the next evening with a book, a game or {partner}', 20],
    ['Do three phone-free evenings in one week', 40]] },
  { id: 'camp-out', name: 'The great camp-out', c: 'explore', kid: 'kid teen', bonus: 100, about: 'Work up to a night away with {kid}.', steps: [
    ['Cook and eat a meal outside with {kid}', 20],
    ['Learn three constellations with {kid}', 20],
    ['Borrow or dig out the gear and pitch the tent for practice', 20],
    ['Sleep one night in the backyard or the living room with {kid}', 30],
    ['Book one night at a campsite', 20],
    ['Camp out with {kid} and leave the phones zipped in a bag', 40]] }
];

// TREATS to buy with XP. These start the list, and can be changed in the app.
// [title, cost]   250 small, 1000 medium, 3000 big, 10000 huge
const TREAT_IDEAS = [
  ['Good coffee, sat down', 250],
  ['An evening of games, no guilt', 1000],
  ['New book or record', 1000],
  ['Dinner out', 3000],
  ['A day off for a hobby', 10000]
];

// TITLES: [from level, title]
const TITLES = [[1, 'First Light'], [3, 'Early Riser'], [6, 'Day Maker'], [10, 'Steady Hand'], [15, 'Trailblazer'],
  [20, 'Bright Spark'], [27, 'Good Influence'], [35, 'Cornerstone'], [45, 'Role Model'], [60, 'Living Legend'], [80, 'Local Treasure'], [100, 'Whole Sunrise']];
