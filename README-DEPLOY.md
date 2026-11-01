# Friday on Netlify: deploy steps

Your site has two parts: index.html (the app) and netlify/functions/chat.js (Friday's AI endpoint).
No AI key is needed or stored in the page.

## 1. Deploy
1. Go to app.netlify.com, sign in, and drag this whole folder (or the zip) onto "Add new site > Deploy manually".
   Use the folder itself or the zip, and keep the file structure as it is.
2. Netlify gives you an address such as https://your-name.netlify.app. Note it.

## 2. AI access (no key needed)
Netlify AI Gateway supplies the AI credentials to the function automatically. You don't create an Anthropic account or add a key.
1. Make sure the site has had at least one production deploy (the drag-and-drop deploy counts).
2. Check that AI Gateway is on for the site in the Netlify dashboard. If the chat says "AI Gateway is not active yet", this is the step to check.
3. Optional: set AI_MODEL in Site settings > Environment variables to pick a model. The default is claude-haiku-5-5. If a model name is rejected, check the model list in the Netlify AI Gateway docs and use one from there.

## 3. Test
- Open your address in Chrome on the phone and ask Friday an open question.
- If she answers from the endpoint, the chat works. If she gives her usual offline reply, check the key and redeploy.

## Notes
- The endpoint only accepts requests from your own site address. This stops other people using your key.
- Netlify's free plan has usage limits for functions and build minutes; check netlify.com for the current numbers.
- Your trades and memory are saved in the browser, per address. A new site address starts empty.
- AI calls use Netlify credits. The free plan includes a set number of credits; check the dashboard for usage.
- Your credit usage can climb if many people use the chat. Consider a rate-limit rule for /api/chat in Netlify.
