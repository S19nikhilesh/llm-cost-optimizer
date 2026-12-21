# Retro

## 1. The hardest bug
The hardest bug was in report sharing. One link had to serve two audiences. Social crawlers do not run my React app, so they needed server-rendered Open Graph tags. A person clicking the same link needed the React report.

I set up a Vercel rewrite so that `/report/:id` went to a backend HTML page with the meta tags, and that page redirected the browser to the app. The result was a redirect loop. The page looked correct on its own, and so did the React route, so the problem was not inside either one. It was in how they connected: redirecting to `/report/:id` matched the rewrite again, which sent the browser back to the backend, which redirected again.

The fix was to give the app a second path, `/report-view/:id`, which is not in the rewrite list. The backend redirects there and the loop stops.

This created a smaller problem. The address bar now showed `/report-view/:id`, and anyone copying it got no link preview. I used `history.replaceState` to restore `/report/:id` and added a "Copy share link" button.

What I learned: a URL has to be traced through every layer (host rewrite, backend, client router), and a shareable link must be tested as both a crawler and a person.

## 2. A decision I reversed
The decision was the format of the preview image. I tried PNG using `@resvg/resvg-js`, but WhatsApp showed only a small thumbnail, so I went back to SVG. SVG needed no extra library, and my test passed because the response contained the savings figure. I even wrote in my README that SVG previews worked across chat and social apps.

That did not hold up. WhatsApp and X do not reliably render SVG previews, so the main sharing feature was at risk while every test stayed green. I reversed the decision and returned to PNG, this time more carefully: a fixed 1200×630 size, a font bundled with the app so text does not depend on what the server has installed, and image type, width and height tags on the report page.

What changed my mind was seeing that my test only proved the server returned what I had written. It did not prove that the app receiving the link could display it. The new test checks the content type, the PNG signature and the dimensions. It still cannot replace pasting a real link into a real chat, which is the check that matters for this feature.

## 3. How the intake prompt evolved
The first prompt listed the model catalog as `provider/model (tier)` and asked for JSON with separate `provider` and `model` fields. In a real Groq call, the model returned `openai/gpt-6.3-astra` in the model field. That was a fair reading of my prompt, because the catalog line looked like one name. My validator matches the provider and model pair exactly, so a correct understanding of the user's workload was rejected.

The input was a plain-English description of an LLM workload naming a model. I did not save the exact sentence, which was a mistake, because I cannot rerun it after prompt changes.

The fix was an explicit rule: put only the model name in `model`, and the provider in `provider`. I did not silently strip prefixes in code, because some Groq model names, such as `openai/gpt-oss-120b`, really contain a slash.

I also added `inferredFields`, so the model says which values it guessed. The form marks them with an "AI" badge and removes it when the user edits the field. Token counts are usually guesses and they drive the result, so users should see that. Next I would save a set of example inputs and rerun them on every prompt change.

## 4. How I used AI coding tools
I used Claude as an assistant for code, debugging help and documentation drafts, including the PNG preview code and a first draft of this retro, which I reviewed against my project.

I did not treat its output as proof. The cost engine is covered by tests with hand-worked expected values, prices are traced to official pricing pages in `PRICING_SOURCES.md`, and LLM intake output is validated in code before it is used.

One time it was wrong: an AI-drafted version of this retro said I had already moved the preview image to PNG, while the code still returned SVG. The draft had followed my build log instead of the code. Checking it against the actual route showed the mismatch, and I changed the code and ran the tests before keeping the claim. A second lesson came from applying the new files: code for one file was pasted into the test file, and the test run caught it immediately.

The takeaway for me is that AI drafts sound equally confident whether they are right or not, so each claim needs to be checked against code, a test or a source.

## 5. Self-rating
- Discipline: 7/10, because I logged work daily, but day one was light and documentation was left late.
- Code quality: 7/10, because the logic is modular and tested, but it is plain JavaScript.
- Design sense: 6/10, because the results are clear and readable, but the visual design is simple.
- Problem-solving: 7/10, because I traced the redirect loop and intake failure to their causes, though preview testing came late.
- Product thinking: 6/10, because the flow is complete and honest about small savings, but recommendations still need per-task quality evidence.