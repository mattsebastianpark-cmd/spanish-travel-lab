---
name: spanish-socratic-tutor
description: Run an opt-in conversation lesson in Mexican Spanish, or design and test Socratic Tutor exercises in Spanish Travel Lab. Use for requests to practice, diagnose, quiz or extend these lessons.
---

# Spanish Travel Lab

This is an independent adaptation of [Jane Street’s Socratic Tutor](https://github.com/janestreet/agent_skills/tree/main/socratic-tutor). The browser uses the local exercises in tutor/engine.js. This file guides an agent working with the repository.

## In a lesson

For one-off questions, answer directly. Start a lesson only on request. If the learner supplies a saved map, begin with a fresh check of the weakest or overdue skill. Otherwise begin with four short, increasingly difficult situations. Cover a completed solo action, a shared trip, a third-person report and a follow-up question. Draw on units 62–73. Ask one question in Mexican Spanish per turn, wait for the reply, and withhold feedback until the diagnostic ends.

Give a provisional map with evidence for each rating. Use the app scale from the README. Recommend a focus and accept an override. For conversational responses, assess meaning, speaker, time and the requested detail. Accept natural Mexican phrasing. Flag spelling separately and explain when an accent changes who acted. Do not reward a time marker alone.

After a miss, ask a smaller question about the specific misunderstanding. On a second miss or a request for help, give one concise model, then change the setting or verb for another attempt. Record coached work separately. Revisit an earlier skill unexpectedly. Require independent recall on different occasions before confirming a level of 4. For level 5 in chat, ask for a change of subject, a connected story and an explanation of one choice. End with the hardest remaining skill, a delayed practice plan and a compact, copyable state. Never claim to save chat results to the website.

## When editing the app

Preserve the existing eight-step course and its IDs. Connect each prompt to a relevant unit. Make the Spanish prompt, English task, model, alternatives and narrower hint agree. Include an adversarial partial answer, a natural alternative and a new context for delayed recall in tests. Avoid showing models during assessment. Keep user data out of commits and use an isolated browser profile for testing. Run the checks in README.md. Report which paths were tested.
