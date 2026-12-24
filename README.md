# Master IELTS

IELTS Academic practice for phone and laptop, built to feel like the computer-delivered test. Four colored pencils on Home show your estimated band in each section against your goal.

**Open it:** https://quinscake.github.io/master-ielts/

**On a phone:** open the link, then Share → Add to Home Screen (iPhone) or ⋮ → Install app / Add to Home screen (Android). After the first visit it opens offline. A recording is saved the first time you play it. Progress is saved on the device and doesn't sync.

**On a laptop without the website:** [download the app](https://github.com/quinscake/master-ielts/archive/refs/heads/main.zip), unzip it and open `index.html` in Chrome or Edge. The arrow button at the top checks GitHub and turns yellow when there's a new version. Press it to update: the first time, choose the app's folder and allow the browser to save changes. Only changed files are downloaded, and your progress stays. Other browsers get a download link instead.

## What's inside

- **Listening:** two timed tests, 80 questions, recorded audio played once, then a script with the evidence for each answer.
- **Reading:** two timed tests, six passages, 80 questions, with highlighting and the evidence for each answer.
- **Writing:** 8 Task 1 figures and 18 Task 2 questions, eight of them with model answers.
- **Speaking:** spoken interview questions for all three parts, 14 Part 1 topics and 14 topic cards.
- **Cards:** 238 in eight decks, on Not Given logic, spelling, numbers, Philippine English, tone, describing data and test rules.
- **Guide:** a five-step plan, notes on each section, a band calculator and links to official practice.

## Marking Writing and Speaking

Reading and Listening are marked in the app. Writing and Speaking are not: press **Copy for marking**, paste into Claude, and save the band it gives you so the pencils and Progress stay up to date. Those bands are estimates, so the app shows them as a range, and an examiner could still land outside it.

## Hosting

Served by GitHub Pages straight from the `main` branch, root folder: Settings → Pages → Deploy from a branch → `main` / `(root)`. Every push to `main` goes live in about a minute.

This repo is public. Keep test dates, scores, schools and essays out of it.

## Files

- `index.html`: the page and its styles
- `core.js`: scoring, saved progress and card scheduling
- `views.js`, `runs.js`: the screens, and the test runners
- `figures.js`: charts, maps and diagrams
- `claude.js`: marking rules and requests
- `listening.js`, `reading.js`, `writing.js`, `speaking.js`, `cards.js`, `guide.js`: the content
- `audio.js`, `audio/`: line timings and recordings
- `update.js`, `version.js`: the Update button. GitHub stamps `version.js` with the commit when it makes the zip (`.gitattributes`), so there's no version number to bump
- `manifest.webmanifest`, `icons/`: home-screen install
- `sw.js`: offline cache. Bump `CACHE` when a recording or an icon changes.

## Credits

Every passage, script, question and model answer was written for this app. Voices: [Kokoro](https://github.com/hexgrad/kokoro) text to speech (Apache 2.0). Fonts: Gabarito and Atkinson Hyperlegible Next (SIL Open Font License). Marking rules are summarized from the public [IELTS band descriptors](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail). Card scheduling comes from [Master Hangul](https://github.com/quinscake/master-hangul).

This is an independent practice app. It isn't made, approved or endorsed by the IELTS partners.
