# Good Day

A habit game for your phone. No accounts, no build step, works offline.

## How it plays

- Tick habits to raise the sun, earn XP and grow your valley. Each part of life grows its own piece of it.
- Three good things make a good day and open the day's chest. If fewer habits are due, the target is lower.
- The morning after a good day, the dog brings something back. In the evening there is room for one line about the best bit of the day.
- Three small quests a day, one challenge a week, longer adventures, and treats you set for yourself.
- A missed day uses a rest day by itself, so your run survives it.
- The day turns over at 4am, and in the morning you can still finish last night's evening habits.

Names, your daughter's age band and your moments are typed on the phone and stay there. They are never in these files.

## Put it on GitHub Pages

1. On github.com, create a new **public** repository, for example `good-day`.
2. Choose **uploading an existing file** and drag in everything from this folder, including the `icons` and `fonts` folders. Commit.
3. Go to **Settings > Pages**, set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute or two it is live at `https://YOUR-USERNAME.github.io/good-day/`.

## Put it on your phone

- **iPhone:** open the address in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the address in Chrome, tap the menu, then **Add to Home screen** or **Install app**.

Install it first, then set up your habits inside the installed app. On iPhone the installed app and Safari keep separate data.

## Your data

Progress is stored only on your phone, never in the repository. Use **Settings > Save a backup** now and then, because deleting the app deletes your progress.

## Changing things

- `data.js`: habits, ideas, quests, weekly challenges, adventures, goals, level titles.
- `workouts.js`: exercises, workouts and timings.
- `guides.js`: romance, family and friends guides, questions and date ideas.
- `RULES` at the top of `core.js`: how many things make a good day, bonus XP and other numbers.
- `art.js` and `art.css`: the drawings and their colours.
- `app.js` and `styles.css`: the screens.

If you add a file, list it in `sw.js` and change the version there, so it works offline.

Upload the changed file and the app picks it up next time it opens online. Changing the habit list does not affect habits you have already set up.
