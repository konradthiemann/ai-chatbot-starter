# Challenge 04 — Implement “Teacher Mode” Chat Tool (ELI5)

Goal
- Add a “Teacher Mode” that makes the assistant respond like a teacher, always explaining concepts using the ELI5 principle (“Explain like I’m 5”).
- Make this work for every user input when Teacher Mode is enabled.
- Keep the app stable: no TypeScript errors, no broken features, existing tools still function.

Context
- “Tools” in this app either preprocess the user request before it hits the model or postprocess the model’s response.
- The best way to guarantee ELI5 for every message is to compose the system prompt with a dedicated teacherPrompt and toggle it on/off via the UI, passing the state to the API.
- If you want visible proof in the UI, add a small message badge when Teacher Mode is on. Unlike the weather tool (which returns a card), Teacher Mode primarily changes prompting.

Key files and symbols
- Prompts: [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts) — extend with [`teacherPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) and integrate into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- API route: [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts) — wire mode through request body into system prompt builder.
- Chat component: [components/chat.tsx](ai-chatbot-starter/components/chat.tsx) — pass the toggle in [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx) and keep current model behavior.
- Input UI: [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) — add a Teacher Mode toggle near the model selector UI; see [`PureMultimodalInput`](ai-chatbot-starter/components/multimodal-input.tsx) and [`PureModelSelectorCompact`](ai-chatbot-starter/components/multimodal-input.tsx).
- Optional message UI: [components/message.tsx](ai-chatbot-starter/components/message.tsx) — add a subtle badge when Teacher Mode is active.
- Types: [lib/types.ts](ai-chatbot-starter/lib/types.ts) — only needed if you expose a visible “tool” part; otherwise no change.

What to build
1) teacherPrompt
- Add teacherPrompt in [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts) and integrate it into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) behind an “enabled” flag.
- Keep existing prompt composition intact (artifactsPrompt, request hints, reasoning model behavior).

2) UI Toggle
- Add a “Teacher Mode” toggle in [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) near the model selector. Persist in a cookie (similar to the model cookie) or local storage.
- Propagate the toggle state up to [components/chat.tsx](ai-chatbot-starter/components/chat.tsx) and include it in the request body via [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx).

3) API Wiring
- Update [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts) to read the Teacher Mode flag from the request and pass it to [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- Do not change tool activation logic for reasoning vs non-reasoning models.

4) Optional Visual Indicator
- In [components/message.tsx](ai-chatbot-starter/components/message.tsx), render a small “Teacher Mode” badge (non-blocking; no tool UI panel is required).

Acceptance criteria
- When Teacher Mode is ON:
  - All assistant replies are simplified and child-friendly (ELI5).
  - No TypeScript errors. All existing features (weather, artifacts, suggestions, etc.) still work.
- When Teacher Mode is OFF:
  - Behavior remains exactly as before.
- The setting persists for the session (cookie or local storage).
- Linting and tests pass:
  - pnpm run lint
  - pnpm test

Verification and suggestions
- Prompt design
  - Add explicit constraints to keep language simple, use analogies, avoid jargon, summarize with 2–3 bullet points, and provide a tiny example if relevant.
  - Ensure code snippets (when generated) still compile and follow project conventions.
- Multi-turn consistency
  - Keep the teacherPrompt in the system prompt instead of relying on a one-off tool call; this preserves ELI5 behavior across the entire conversation while enabled.
- Reasoning model compatibility
  - Keep the current logic where reasoning model omits active tools. Teacher Mode should only influence the prompt composition; do not change experimental_activeTools.
- Safety
  - In teacherPrompt, include guidance to avoid overpromising, keep factual accuracy, and handle unknowns by stating uncertainty.
- UI cohesion
  - Toggle placement: next to model selector in [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) for discoverability.
  - Persist with cookie (align with [`saveChatModelAsCookie`](ai-chatbot-starter/app/(chat)/actions.ts)) for consistency and server access, or local storage if you prefer client-only state.
- Tests
  - Add a unit/integration test that verifies the API route composes teacherPrompt into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) when enabled. You can mirror patterns from existing prompt tests in [tests/prompts](ai-chatbot-starter/tests/prompts/basic.ts).

Copilot prompt (paste this into GitHub Copilot)
- Please follow these instructions exactly, keep diffs minimal, and do not break existing features.

1) Add teacherPrompt and integrate into systemPrompt
- File: [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts)
- Add:
  - export const teacherPrompt = "...": Guidance to explain like to a 5-year-old, use simple words, analogies, short sentences, bullet summary, safe disclaimers, and tiny examples.
- Extend existing [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) to accept an optional flag enableTeacherMode: boolean. When true, append teacherPrompt at the end of the system prompt composition. Keep existing logic for reasoning vs non-reasoning models intact.

2) Add a Teacher Mode toggle to the input UI
- File: [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx)
- Next to the model selector in [`PureMultimodalInput`](ai-chatbot-starter/components/multimodal-input.tsx), add a compact toggle “Teacher Mode”.
- Persist state via cookie “teacher-mode” (mirror [`saveChatModelAsCookie`](ai-chatbot-starter/app/(chat)/actions.ts)). Create a new server action saveTeacherModeAsCookie(mode: "on" | "off") in [app/(chat)/actions.ts](ai-chatbot-starter/app/(chat)/actions.ts).

3) Pass Teacher Mode to the server
- File: [components/chat.tsx](ai-chatbot-starter/components/chat.tsx)
- In [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx), add selectedTeacherMode: boolean to the request body (derive from toggle state).
- Ensure current model behavior and visibility routing remain unchanged.

4) Use the flag on the API route
- File: [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts)
- Read selectedTeacherMode from request body and pass enableTeacherMode to [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- Do not change experimental_activeTools logic for the reasoning model.

5) Optional: add a subtle badge for Teacher Mode
- File: [components/message.tsx](ai-chatbot-starter/components/message.tsx)
- When Teacher Mode is enabled, show a tiny “Teacher Mode” badge near the assistant message header. Keep it lightweight and non-intrusive.

6) Constraints and quality gates
- No TypeScript errors.
- Do not break weather tool rendering or artifacts behavior.
- Keep code consistent with project conventions.
- Keep changes minimal and focused.

7) Acceptance tests (light)
- Confirm with a manual chat run that enabling Teacher Mode results in simpler, analogy-rich ELI5 answers.
- Confirm disabling reverts to normal style.
- Run:
  - pnpm run lint
  - pnpm test

Suggested teacherPrompt content (example to implement)
- Keep language simple, short sentences, no jargon.
- Use friendly, encouraging tone like a teacher.
- Use a kid-friendly analogy where helpful.
- Provide a 2–3 bullet summary at the end.
- If code is requested:
  - Keep examples minimal and runnable.
  - Add 1–2 comments to explain “what” and “why”.
- If unsure, say “I’m not sure” and suggest a simple next step.

Notes
- The Weather Tool example shows special rendering; Teacher Mode mainly modifies the system prompt. Don’t create a visible tool panel unless you want an optional badge.
- Do not add “teacherMode” to experimental_activeTools; it is a prompt modifier, not a model-side tool call.

```// filepath: /Users/konrad.thiemann/DA/ai-chatbot-starter/challenge04.md
# Challenge 04 — Implement “Teacher Mode” Chat Tool (ELI5)

Goal
- Add a “Teacher Mode” that makes the assistant respond like a teacher, always explaining concepts using the ELI5 principle (“Explain like I’m 5”).
- Make this work for every user input when Teacher Mode is enabled.
- Keep the app stable: no TypeScript errors, no broken features, existing tools still function.

Context
- “Tools” in this app either preprocess the user request before it hits the model or postprocess the model’s response.
- The best way to guarantee ELI5 for every message is to compose the system prompt with a dedicated teacherPrompt and toggle it on/off via the UI, passing the state to the API.
- If you want visible proof in the UI, add a small message badge when Teacher Mode is on. Unlike the weather tool (which returns a card), Teacher Mode primarily changes prompting.

Key files and symbols
- Prompts: [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts) — extend with [`teacherPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) and integrate into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- API route: [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts) — wire mode through request body into system prompt builder.
- Chat component: [components/chat.tsx](ai-chatbot-starter/components/chat.tsx) — pass the toggle in [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx) and keep current model behavior.
- Input UI: [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) — add a Teacher Mode toggle near the model selector UI; see [`PureMultimodalInput`](ai-chatbot-starter/components/multimodal-input.tsx) and [`PureModelSelectorCompact`](ai-chatbot-starter/components/multimodal-input.tsx).
- Optional message UI: [components/message.tsx](ai-chatbot-starter/components/message.tsx) — add a subtle badge when Teacher Mode is active.
- Types: [lib/types.ts](ai-chatbot-starter/lib/types.ts) — only needed if you expose a visible “tool” part; otherwise no change.

What to build
1) teacherPrompt
- Add teacherPrompt in [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts) and integrate it into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) behind an “enabled” flag.
- Keep existing prompt composition intact (artifactsPrompt, request hints, reasoning model behavior).

2) UI Toggle
- Add a “Teacher Mode” toggle in [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) near the model selector. Persist in a cookie (similar to the model cookie) or local storage.
- Propagate the toggle state up to [components/chat.tsx](ai-chatbot-starter/components/chat.tsx) and include it in the request body via [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx).

3) API Wiring
- Update [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts) to read the Teacher Mode flag from the request and pass it to [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- Do not change tool activation logic for reasoning vs non-reasoning models.

4) Optional Visual Indicator
- In [components/message.tsx](ai-chatbot-starter/components/message.tsx), render a small “Teacher Mode” badge (non-blocking; no tool UI panel is required).

Acceptance criteria
- When Teacher Mode is ON:
  - All assistant replies are simplified and child-friendly (ELI5).
  - No TypeScript errors. All existing features (weather, artifacts, suggestions, etc.) still work.
- When Teacher Mode is OFF:
  - Behavior remains exactly as before.
- The setting persists for the session (cookie or local storage).
- Linting and tests pass:
  - pnpm run lint
  - pnpm test

Verification and suggestions
- Prompt design
  - Add explicit constraints to keep language simple, use analogies, avoid jargon, summarize with 2–3 bullet points, and provide a tiny example if relevant.
  - Ensure code snippets (when generated) still compile and follow project conventions.
- Multi-turn consistency
  - Keep the teacherPrompt in the system prompt instead of relying on a one-off tool call; this preserves ELI5 behavior across the entire conversation while enabled.
- Reasoning model compatibility
  - Keep the current logic where reasoning model omits active tools. Teacher Mode should only influence the prompt composition; do not change experimental_activeTools.
- Safety
  - In teacherPrompt, include guidance to avoid overpromising, keep factual accuracy, and handle unknowns by stating uncertainty.
- UI cohesion
  - Toggle placement: next to model selector in [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx) for discoverability.
  - Persist with cookie (align with [`saveChatModelAsCookie`](ai-chatbot-starter/app/(chat)/actions.ts)) for consistency and server access, or local storage if you prefer client-only state.
- Tests
  - Add a unit/integration test that verifies the API route composes teacherPrompt into [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) when enabled. You can mirror patterns from existing prompt tests in [tests/prompts](ai-chatbot-starter/tests/prompts/basic.ts).

Copilot prompt (paste this into GitHub Copilot)
- Please follow these instructions exactly, keep diffs minimal, and do not break existing features.

1) Add teacherPrompt and integrate into systemPrompt
- File: [lib/ai/prompts.ts](ai-chatbot-starter/lib/ai/prompts.ts)
- Add:
  - export const teacherPrompt = "...": Guidance to explain like to a 5-year-old, use simple words, analogies, short sentences, bullet summary, safe disclaimers, and tiny examples.
- Extend existing [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts) to accept an optional flag enableTeacherMode: boolean. When true, append teacherPrompt at the end of the system prompt composition. Keep existing logic for reasoning vs non-reasoning models intact.

2) Add a Teacher Mode toggle to the input UI
- File: [components/multimodal-input.tsx](ai-chatbot-starter/components/multimodal-input.tsx)
- Next to the model selector in [`PureMultimodalInput`](ai-chatbot-starter/components/multimodal-input.tsx), add a compact toggle “Teacher Mode”.
- Persist state via cookie “teacher-mode” (mirror [`saveChatModelAsCookie`](ai-chatbot-starter/app/(chat)/actions.ts)). Create a new server action saveTeacherModeAsCookie(mode: "on" | "off") in [app/(chat)/actions.ts](ai-chatbot-starter/app/(chat)/actions.ts).

3) Pass Teacher Mode to the server
- File: [components/chat.tsx](ai-chatbot-starter/components/chat.tsx)
- In [`prepareSendMessagesRequest`](ai-chatbot-starter/components/chat.tsx), add selectedTeacherMode: boolean to the request body (derive from toggle state).
- Ensure current model behavior and visibility routing remain unchanged.

4) Use the flag on the API route
- File: [app/(chat)/api/chat/route.ts](ai-chatbot-starter/app/(chat)/api/chat/route.ts)
- Read selectedTeacherMode from request body and pass enableTeacherMode to [`systemPrompt`](ai-chatbot-starter/lib/ai/prompts.ts).
- Do not change experimental_activeTools logic for the reasoning model.

5) Optional: add a subtle badge for Teacher Mode
- File: [components/message.tsx](ai-chatbot-starter/components/message.tsx)
- When Teacher Mode is enabled, show a tiny “Teacher Mode” badge near the assistant message header. Keep it lightweight and non-intrusive.

6) Constraints and quality gates
- No TypeScript errors.
- Do not break weather tool rendering or artifacts behavior.
- Keep code consistent with project conventions.
- Keep changes minimal and focused.

7) Acceptance tests (light)
- Confirm with a manual chat run that enabling Teacher Mode results in simpler, analogy-rich ELI5 answers.
- Confirm disabling reverts to normal style.
- Run:
  - pnpm run lint
  - pnpm test

Suggested teacherPrompt content (example to implement)
- Keep language simple, short sentences, no jargon.
- Use friendly, encouraging tone like a teacher.
- Use a kid-friendly analogy where helpful.
- Provide a 2–3 bullet summary at the end.
- If code is requested:
  - Keep examples minimal and runnable.
  - Add 1–2 comments to explain “what” and “why”.
- If unsure, say “I’m not sure” and suggest a simple next step.

Notes
- The Weather Tool example shows special rendering; Teacher Mode mainly modifies the system prompt. Don’t create a visible tool panel unless you want an optional badge.
- Do not add “teacherMode” to experimental_activeTools; it is a prompt modifier, not a model-side tool call.
