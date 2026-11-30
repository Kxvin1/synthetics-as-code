# Synthetics as code

Your Playwright tests and your API checks, defined in this repo and deployed to Checkly with the Checkly CLI. Every check lives in code, runs on a schedule from the US and the EU, and emails you when it fails.

| Group | What's in it | How often | Alerts |
|---|---|---|---|
| **Playwright checks** | Every Playwright test in `src/playwright/` (your 2 tests today) | Every 10 minutes, from the US and the EU at the same time | Email to raccoon@checklyhq.com |
| **API checks** | One check per user in `src/data/users.json` (3 today) | Every 5 minutes, the US and the EU taking turns | Email to raccoon@checklyhq.com |

## Contents

- [Get started](#get-started)
- [How it's organized](#how-its-organized)
- [Add a new Playwright check](#add-a-new-playwright-check)
- [Add or change an API check](#add-or-change-an-api-check)
- [Alerts](#alerts)
- [Your API token](#your-api-token)
- [Why your two tests weren't passing](#why-your-two-tests-werent-passing)
- [Run the Playwright tests on your machine](#run-the-playwright-tests-on-your-machine)
- [Good to know](#good-to-know)
- [Commands](#commands)

## Get started

You need Node.js 22.13 or newer (`node -v` shows yours). The Checkly CLI won't start on older versions. Clone this repo, then run these from its folder:

```bash
npm install

# 1. Log in to your Checkly account (follow the prompt; once per machine)
npx checkly login

# 2. Store your API token in Checkly as a secret (once). Paste the token without the word "Bearer".
npx checkly env add API_TOKEN <your-token> --secret

# 3. Run every check on Checkly's infrastructure, without deploying anything
npm test

# 4. Deploy: shows what will change, asks you to confirm, then creates or updates both groups and all checks
npm run deploy
```

That's it. After the deploy, the checks run on their schedule and email you if anything breaks.

## How it's organized

```
checkly.config.ts              project settings: runtime, locations, where checks live
src/
  playwright/                  ALL your Playwright tests live here
    shop-add-to-cart-and-signup.spec.ts
    pokemon-type.spec.ts
  data/users.json              the URLs your API checks are made from
  playwright-checks.check.ts   group 1: picks up every test in src/playwright/
  api-checks.check.ts          group 2: makes one API check per user in users.json
  utils/
    create-api-checks.ts       the reusable function that builds the API checks
    alert-channels.ts          the email alert both groups use
```

## Add a new Playwright check

Drop a new `*.spec.ts` file into `src/playwright/`, then run `npm test` and `npm run deploy`. The CLI picks it up and adds it to the **Playwright checks** group. There's nothing to register.

## Add or change an API check

Edit `src/data/users.json`, then deploy. Each entry becomes one check that:

1. calls `profile_url` with your token (`Authorization: Bearer {{API_TOKEN}}`)
2. expects a **200** status code
3. expects the response's `id` and `name` to match the entry in the file

Add an entry and you get a new check. Change one and its check updates. Remove one and its check is removed, along with its run history.

The function is reusable. To make checks from another JSON file, add one line at the end of `src/api-checks.check.ts`:

```ts
createApiChecks(loadUsers(path.join(__dirname, 'data', 'more-users.json')), apiGroup)
```

Give each entry an `id` that no other file uses, since the id names the check. To put those checks in a group of their own, create a second group the way `apiGroup` is created and pass it instead.

## Alerts

Both groups email **raccoon@checklyhq.com** when a check fails, and again when it recovers. To use another address, change `ALERT_EMAIL` in `src/utils/alert-channels.ts` and deploy.

To keep every email meaningful, a failure is retried first:

- **Playwright checks** retry twice, 30 seconds apart, in the same location. Each run checks the US and the EU at the same time, so a problem that only shows in one region, such as the consent banner breaking in the EU, still emails you. That's two runs per check every 10 minutes.
- **API checks** retry twice, after 10 and then 20 seconds, from a different location, so a network blip in one region isn't counted as a failure.

You get an email only if the retries fail too.

## Your API token

The token never lives in this repo. It's stored in Checkly as a **secret** environment variable, so it isn't shown in the Checkly UI or in check logs. The checks read it as `{{API_TOKEN}}`.

- **Rotate it:** since the token was shared in a chat, I'd recommend issuing a new one. Then update it with `npx checkly env update API_TOKEN <new-token> --secret`. No code change or redeploy is needed.
- **Before you commit:** if you keep a local `.env` file (see `.env.example`), it's git-ignored. `npm run check:secrets` fails if the token shows up in any file git would commit.

## Why your two tests weren't passing

**The shop test** (`shop-add-to-cart-and-signup.spec.ts`):

- `expect(searchBar).toBeVisible;` is missing `await` and `()`, so it never checked anything. All three of those lines are fixed.
- "Continue Shopping" is a **button**, not a link, so the test waited on a link that doesn't exist.
- The checkout pop-up's link says **"Register / Login"**, not "Register / Signup".
- The consent banner only appears in some regions (it's a GDPR banner) and can show up late, so checking it once on load was hit or miss. A Playwright locator handler now clicks it whenever it appears.
- The shop shows full-page ads that can block clicks. The test now blocks the ad servers so the check is about your shop, not the ads.

**The Pokémon API test** (`pokemon-type.spec.ts`):

- `forms` is a list, so `pokemonForm.forms.url` was `undefined`. It's `forms[0].url`.
- `types[0].type` is an object (`{ name, url }`), so it never equaled `'electric'`. It's `types[0].type.name`.
- `expect(response).toBeOK()` needs an `await`. Without it, the test keeps going past a bad response, and the failure shows up in a later step instead of on the line that caused it.

## Run the Playwright tests on your machine

```bash
npx playwright install chromium   # once
npm run test:local
```

This repo uses Playwright 1.58.2, the same version as Checkly's `2026.04` runtime, so a test behaves the same on your machine and in Checkly.

## Good to know

| If you see this | It usually means | What to do |
|---|---|---|
| API checks fail with **401** | The `API_TOKEN` secret is missing or out of date | `npx checkly env update API_TOKEN <token> --secret` |
| API checks are slow or time out once, then pass | The API's host was asleep and took a while to wake up | Nothing: the retry covers it. If it keeps happening, the host needs to stay awake. |
| The shop check fails on a click | An ad or a new pop-up covered the page | Open the failed result in Checkly: the trace and screenshot show what was on top |
| A new test isn't showing up | The file isn't in `src/playwright/` or doesn't end in `.spec.ts` | Move or rename it, then `npm run deploy` |
| `npx checkly` says it needs a newer Node.js | Your Node.js is older than 22.13 | Install Node.js 22.13 or newer, then run the command again |
| `npm install` reports 4 moderate vulnerabilities | They're in the Checkly CLI's own dependencies, which run only on your machine when you test or deploy | Nothing. Skip `npm audit fix --force`, which can install breaking versions |
| Your Products page has no search box in some browsers | The box sits inside a section with the id `advertisement`, which an ad blocker can hide | Nothing for your checks: they run in a clean browser, so they still find it. Some of your visitors may not see search, though |

## Commands

| Command | What it does |
|---|---|
| `npm test` | Runs every check on Checkly, without deploying |
| `npm run deploy` | Shows what will change, asks you to confirm, then deploys both groups and all checks |
| `npm run test:local` | Runs the Playwright tests on your machine |
| `npm run typecheck` | Checks the TypeScript |
| `npm run check:secrets` | Fails if your token is in any file git would commit |
| `npx checkly deploy --preview` | Shows what a deploy would change, without changing anything |
