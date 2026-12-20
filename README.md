# Spanish Travel Lab

Interactive Spanish travel and conversation learning program

## Try the Socratic Tutor

Open the site and choose **Socratic Tutor** next to Guided Loop. For a local preview, serve this folder with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the course](http://127.0.0.1:8000/). Use a fresh browser profile and stay signed out for testing.

1. Listen to each of four prompts. Say your answer aloud and type a short reply, or choose **I’m unsure**. The initial map appears after the fourth turn.
2. Choose a focus. The tutor suggests the weakest pattern. Practice gives a narrower question after a miss and a model after another miss. You can request the answer directly. Open the linked course unit to use the eight-step loop, then return to the tutor tab.
3. Finish practice and come back in 24 hours for a mixed review with different scenarios. A missed review brings that pattern back into practice. Once all four patterns reach 4, try the mixed challenge.
4. For open-ended role-play, expand **Practice a real conversation in chat** on the results screen. Copy the prompt into a chat. It includes scores and a topic, omitting your written replies. Chat progress stays separate.

The tutor is an independent adaptation of [Jane Street’s Socratic Tutor](https://github.com/janestreet/agent_skills/tree/main/socratic-tutor). The website uses scripted situations and local checks for units 62–73. It sends no prompts to a model and requires no additional API key. Speech playback uses your browser's voices. A compatible coding agent can use the repository skill in `.agents/skills/spanish-socratic-tutor` for a live lesson. For example, ask it to use `$spanish-socratic-tutor` to practice narrating a weekend trip in Mexico.

## Understand the scores

| Level | Evidence for this written pattern |
| --- | --- |
| 0 | No assessment yet |
| 1 | Needs review |
| 2 | Solved a practice item |
| 3 | One independent match, still provisional |
| 4 | Independent matches across two sessions separated by a scheduled review |
| 5 | Level 4 plus a successful mixed challenge |

These are practice indicators. The browser checks curated short replies, including selected variants, and may miss idiomatic alternatives. It flags accents separately. The Guided Loop uses conservative whole-answer checks for past-tense transfer to prevent a word like “ayer” from earning credit. A response marked for comparison can still be valid. Other units keep their existing checks. Previous review totals are preserved.

The tutor saves the current draft, last assessment replies, scores, practice state and review time in the course profile. Signed-in profiles use the existing revision-checked `lab:tutor` record in learning_memory. No database migration is required. Restart tutor clears only the current tutor run. It does not change Guided Loop progress. Keep private answers and account details out of Git.

## Verification

Run `node --test tests/tutor.test.js` with Node 20 or newer. Run `python3 tests/browser.py` with Python Playwright and Chromium installed. Set `CHROMIUM_PATH` to a custom executable if needed. The browser test blocks external HTTPS calls and uses disposable storage. The cloud test checks local serialization only. Verify real account sync separately with a test account before relying on cross-device resume.
