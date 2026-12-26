// The Romance and Family and friends sections. Safe to edit.
// {partner} {kid} {dog} become names typed on the phone. Lines to try speak as "I / my", like the rest of the app.

// c: area. try: [line, XP], each can be added to today.
const GUIDES = {
  romance: [
    { id: 'notice', name: 'Notice the small moments', c: 'partner', text: 'Closeness is mostly built in tiny exchanges: a comment about the day, a sigh, a "look at this". Looking up and answering says "you matter" many times a day.', try: [
      ['Put my phone down every time {partner} speaks to me tonight', 10], ['Greet {partner} properly before anything else when we meet', 10], ['Ask one follow-up question about something {partner} mentioned', 10]] },
    { id: 'thanks', name: 'Say the good things out loud', c: 'partner', text: 'After years together, most appreciation is thought and never said. Be specific: what happened, and why it mattered.', try: [
      ['Tell {partner} one thing I admired this week, and why', 10], ['Thank {partner} for a job that usually goes unnoticed', 10], ['Leave a note where {partner} will find it tomorrow', 10]] },
    { id: 'listen', name: 'Listen before fixing', c: 'partner', text: 'Most hard-day stories are not a request for a solution. Ask "do you want ideas, or an ear?" and then do that one.', try: [
      ['Ask {partner} about the day and only listen for ten minutes', 20], ['Say back what I heard before giving my view', 10]] },
    { id: 'load', name: 'Share the thinking, not just the jobs', c: 'partner', text: 'Few things help romance like being less tired. Owning a job means noticing it, planning it and finishing it without being asked.', try: [
      ['Take one recurring job off {partner} for good, including the remembering', 30], ['Ask {partner} which job weighs the most right now', 10], ['Handle one full bedtime or morning so {partner} can rest', 20]] },
    { id: 'touch', name: 'Bring back everyday affection', c: 'partner', text: 'Touch that is not leading anywhere makes everything else easier. Hold hands, sit close, hug for longer than usual. Keep it welcome and unhurried.', try: [
      ['Hug {partner} for a slow twenty seconds', 10], ['Hold hands with {partner} on a walk or on the couch', 10], ['Go to bed at the same time as {partner}, phones outside', 20]] },
    { id: 'intimacy', name: 'Talk about intimacy kindly', c: 'partner', text: 'Desire changes with stress, sleep and small children. Talk about it away from the bedroom, start with what you like, be curious, and take "not tonight" with good grace.', try: [
      ['Tell {partner} something I love about being close', 10], ['Ask {partner} what helps to feel relaxed and wanted', 20], ['Plan an unhurried evening alone with {partner}, no expectations', 30]] },
    { id: 'argue', name: 'Argue better', c: 'partner', text: 'Every couple argues. Start softly, stick to one issue, and take a break of at least 20 minutes when it heats up. Then come back to it. A quick repair counts for more than winning.', try: [
      ['Raise one small issue with {partner} gently, starting with "I feel"', 20], ['Apologise to {partner} for my part, with no "but"', 20], ['Agree with {partner} on a word that means we both need a break', 10]] },
    { id: 'dates', name: 'Protect time for two', c: 'partner', text: 'A date does not need a sitter or a booking. It needs a set time, no logistics talk, and now and then something new to both of you.', try: [
      ['Pick a regular date night with {partner} and put it in both calendars', 20], ['Plan the whole of our next date so {partner} only has to turn up', 30]] }
  ],
  family: [
    { id: 'ten', name: 'Ten minutes, her choice', c: 'family', text: 'Short daily time where she leads and you follow does more than a big day out once a month. No teaching, no phone, no fixing.', try: [
      ['Give {kid} ten minutes where she picks and leads', 20], ['Let {kid} teach me her favourite game', 10]] },
    { id: 'arrive', name: 'Arrive home properly', c: 'family', text: 'The first few minutes set the tone for the evening. Finish the call outside, take a breath, then walk in ready.', try: [
      ['Leave my phone by the door for the first half hour at home', 10], ['Take three slow breaths before I walk in the door', 10]] },
    { id: 'feelings', name: 'When she is upset', c: 'family', text: 'Calm comes before lessons. Get down to her level, name the feeling, wait, and solve it together later. If you lose your temper, going back to say sorry teaches her a lot.', try: [
      ['Name the feeling before offering {kid} a solution', 10], ['Say sorry to {kid} for a moment I got wrong', 20]] },
    { id: 'ritual', name: 'Start a small tradition', c: 'family', text: 'Children remember what repeats. Friday pizza, a silly handshake, Sunday pancakes. Small enough to survive a bad week.', try: [
      ['Invent a secret handshake with {kid}', 10], ['Choose one family tradition with everyone and do it this week', 20]] },
    { id: 'roots', name: 'Parents and relatives', c: 'friends', text: 'Regular and short beats rare and long. Ask for the stories now, while you can.', try: [
      ['Ask a parent or older relative for a story I have never heard', 20], ['Send a relative a photo from this week', 10], ['Set up a call between {kid} and a relative', 10]] }
  ],
  friends: [
    { id: 'first', name: 'Go first', c: 'friends', text: 'Nearly everyone is glad to hear from an old friend, and nearly everyone waits for the other person. A two-line message is enough.', try: [
      ['Message a friend I miss: "Saw this and thought of you"', 10], ['Ring a friend while I am out walking', 20]] },
    { id: 'regular', name: 'Make it a standing plan', c: 'friends', text: 'Friendships fade from lack of planning more than lack of care. A fixed first Thursday means nobody has to organise it.', try: [
      ['Suggest a regular monthly catch-up to one or two friends', 20], ['Invite a friend to join something I am doing anyway', 20]] },
    { id: 'deeper', name: 'Go one question deeper', c: 'friends', text: 'After "how is work?", ask "and how are you, really?" Then leave a gap. Answering honestly yourself makes it easier for them.', try: [
      ['Ask a friend how they are really going, and wait for the answer', 20], ['Tell a friend one honest thing about how I am going', 20]] },
    { id: 'show', name: 'Turn up', c: 'friends', text: 'People remember who helped them move, came to the thing, or checked in a week after bad news.', try: [
      ['Offer a friend one specific bit of help', 20], ['Check in with someone who has had a rough month', 10]] }
  ]
};

const QUESTIONS = {
  romance: ['What was the best part of your week?', 'When did you feel closest to me lately?', 'What is something you would love us to do this year?', 'What do you miss from when we first met?', 'What is one thing I do that makes your day easier?', 'What has been on your mind that I might not have noticed?', 'If we had a free weekend and no jobs, what would you choose?', 'What did you believe about love when you were 18?', 'Which of our memories would you like to live again?', 'What is something new you would like to try together?', 'When do you feel most like yourself?', 'What would make next week feel lighter?', 'What is a small thing that always makes you feel loved?', 'What are you proud of that nobody has mentioned?', 'What do you hope we are like in twenty years?', 'What should we laugh about more?', 'What is a compliment you still remember?', 'What would your perfect ordinary day look like?'],
  family: ['What made you laugh today?', 'If our house had a rule that you made, what would it be?', 'Who was kind to you today?', 'What would you do with an extra day in the week?', 'What is something you are better at than me?', 'If you could swap lives with an animal for a day, which one?', 'What was the trickiest part of today?', 'What should we do this weekend that costs nothing?', 'What is the best meal in the whole world?', 'What do you want to know about when I was little?', 'What is something you would like more help with?', 'If we opened a shop together, what would it sell?', 'What smell makes you happy?', 'What would you name a boat?', 'What is one thing you want to learn this year?', 'When do you feel brave?']
};

// [idea, XP, where]
const DATES = [
  ['Cook something new with {partner}, music on, phones away', 20, 'home'], ['Have dessert with {partner} on a blanket in the yard', 20, 'home'], ['Play a card or board game with {partner}, loser makes breakfast', 20, 'home'],
  ['Recreate our first date at home with {partner}', 30, 'home'], ['Trade massages with {partner}, no rush', 20, 'home'], ['Make a list with {partner} of ten things to do together this year', 20, 'home'],
  ['Watch a film that {partner} loves and I have never seen', 20, 'home'], ['Look through old photos with {partner} and tell the stories', 20, 'home'],
  ['Take {partner} for a sunset walk and a hot drink', 20, 'out'], ['Have breakfast out with {partner} before work', 20, 'out'], ['Take {partner} to a town or suburb we have never explored', 40, 'out'],
  ['Do a class with {partner}: dance, pottery, cooking, climbing', 40, 'out'], ['See live music or comedy with {partner}', 40, 'out'], ['Swim or paddle somewhere beautiful with {partner}', 30, 'out'],
  ['Go to a second-hand bookshop with {partner} and choose a book for each other', 20, 'out'], ['Dress up and take {partner} somewhere a bit special', 40, 'out']
];
