# Deploying the "Ask about Nicholas" assistant

This guide walks through putting a new version of the assistant's worker live. It assumes no coding experience. Plan on about 20 minutes the first time and 2 minutes after that.

## What you are deploying

The assistant on the site does not talk to Claude directly. It sends each question to a small program called a **Cloudflare Worker** (the code in this folder). The worker holds the secret API key, adds the rules about what the assistant may say, asks Claude, and sends the answer back. Merging a pull request on GitHub updates the website, but **it does not update the worker**. The worker only changes when you run the deploy command below.

## One-time setup

### 1. Install Node.js

Node.js lets your computer run the Cloudflare tool (called Wrangler).

1. Go to https://nodejs.org and download the version marked **LTS**.
2. Run the installer and accept the defaults.
3. Open a terminal:
   - **Mac:** press Cmd + Space, type `Terminal`, press Enter.
   - **Windows:** press the Windows key, type `PowerShell`, press Enter.
4. Type `node -v` and press Enter. You should see a version number such as `v22.x.x`. If you see "command not found", restart the computer and try again.

### 2. Get a copy of the site's code on your computer

The easiest route is **GitHub Desktop**:

1. Download it from https://desktop.github.com and sign in with your GitHub account.
2. Choose **File > Clone repository**, pick `nicholaskadunce-site`, and note the folder it saves to (for example `Documents/GitHub/nicholaskadunce-site`).

After this, each time you deploy, open GitHub Desktop and click **Fetch origin**, then **Pull origin**, so your copy has the latest code.

### 3. Sign in to Cloudflare from the terminal

In the terminal, run:

```
npx wrangler@latest login
```

If it asks "Need to install the following packages... Ok to proceed?", type `y` and press Enter. A browser window opens. Sign in to the Cloudflare account that owns the worker and click **Allow**. The terminal will say you are logged in.

## Every time you deploy

### 1. Move the terminal into the worker folder

Replace the path with wherever GitHub Desktop saved the code:

- **Mac:** `cd ~/Documents/GitHub/nicholaskadunce-site/cloudflare-worker`
- **Windows:** `cd $HOME\Documents\GitHub\nicholaskadunce-site\cloudflare-worker`

Tip: you can type `cd ` (with a space) and then drag the `cloudflare-worker` folder from Finder or File Explorer into the terminal window to fill in the path.

### 2. Deploy

```
npx wrangler@latest deploy
```

Wrangler uploads `worker.js` and the settings in `wrangler.toml`. When it finishes it prints the worker's address, which ends in `workers.dev`. That is it: the new version is live.

You do **not** need to enter the API key again. It was saved in Cloudflare the first time and stays there. Only if the assistant says it is offline after a deploy, and the live log (below) shows an authentication error, set it again with:

```
npx wrangler@latest secret put ANTHROPIC_API_KEY
```

Paste the key from the Claude Console when asked and press Enter. The key never goes in any file.

## Check that it works (2 minutes)

1. **The assistant answers on your site.** Open the site, click **Ask about Nicholas**, and ask a question. You should get a normal answer.
2. **Other websites are blocked.** Paste the `workers.dev` address into a new browser tab. You should see `{"error":"Forbidden"}`. That is correct: the worker only answers your own site.
3. **The rate limit works.** On your site, send four questions as fast as you can. One of them should reply "That is a lot of questions in a short time. Please wait a minute, then ask again." Wait a minute and it works again.

If step 1 shows "The assistant is offline right now", see Troubleshooting.

## Settings you may want to change

All in `wrangler.toml`. After any change, run the deploy command again.

- **Which web addresses may use the assistant:** `ALLOWED_ORIGINS`. It currently allows `https://nicholaskadunce.com`, `https://www.nicholaskadunce.com` and `https://nicholaskadunce.github.io`. If your site lives anywhere else, add that address (just the `https://name.com` part, no path), separated by a comma.
- **How many questions a visitor may ask:** the two `[[ratelimits]]` blocks. Now: 3 in any 10 seconds and 10 in any minute, per visitor. Cloudflare only allows periods of 10 or 60 seconds.
- **Which Claude model answers:** `MODEL` at the top of `worker.js`. It is `claude-sonnet-5-5`.

## A spending cap (strongly recommended)

The rate limit slows down any one visitor, but a spending cap protects your wallet no matter what. Sign in at https://console.anthropic.com, open **Settings**, and look for **Limits** (or **Billing**). Set a monthly spend limit you are comfortable with, for example $20. If the cap is ever reached, the assistant shows its offline message and the rest of the site keeps working.

## Troubleshooting

- **See what the worker is doing live:** in the `cloudflare-worker` folder, run `npx wrangler@latest tail`, then ask a question on the site. Errors print in the terminal. Press Ctrl + C to stop.
- **The assistant says it is offline, and you are on a different address than the ones listed above:** add that address to `ALLOWED_ORIGINS` and deploy again.
- **Undo a deploy:** run `npx wrangler@latest rollback` and choose the previous version. The site goes back to the old worker within seconds.
