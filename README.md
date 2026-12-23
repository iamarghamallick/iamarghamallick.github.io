# Argha Mallick Portfolio

Live site: https://iamarghamallick.github.io

This repository contains my personal portfolio website. It presents my background as a software engineer and full stack developer, along with my resume, skills, publications, featured projects, and contact details.

## Overview

The site is a single-page static portfolio built with HTML, CSS, and vanilla JavaScript. It is designed to be responsive, easy to navigate, and visually polished across desktop and mobile devices.

## Features

- Hero section with quick links to contact, projects, and social profiles
- About section with a short bio and personal details
- Skills grouped by discipline, plus spoken languages
- Professional timeline with expandable education, leadership, and certification details
- Research and publication highlight with citation modal
- Filterable project gallery with GitHub repositories, live demos, and the paper
- Contact section with direct email and social links
- Dark mode toggle and scroll-to-top button
- Resume PDF button linked to the latest version of my CV
- Ask Argha chat with suggested questions, linked sources, and optional AI replies

## Tech Stack

- HTML5
- CSS3
- JavaScript
- Inline SVG icons and locally hosted DM Sans
- GitHub Pages for hosting

## Project Structure

```text
.
├── portfolio.json         # Shared public content
├── _template/index.html   # Page layout
├── build.mjs              # Static HTML generator
├── index.html             # Generated page, committed for GitHub Pages
├── styles.css
├── script.js
├── fonts/      # DM Sans and its Open Font License
├── robots.txt
├── sitemap.xml
├── chat/       # Chat UI and answer matching
├── worker/     # Cloudflare Worker, configuration, and tests
├── README.md
└── images/
	└── projects/
```

## Run Locally

Open the checked-in `index.html` directly or use a local server. Viewing the site needs no build or dependencies. Local previews use saved chat answers and skip the public visit counter. The contact form still sends real submissions.

Example with VS Code Live Server:

1. Install the Live Server extension.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose Open with Live Server.

## Updating the portfolio

Edit [portfolio.json](portfolio.json) once for the portfolio, saved replies and Cloudflare AI context. The file is public, including the optional project details used by chat. Keep credentials and private information out of it. If you update your resume, copy any changed public facts into this file. The site links to the PDF without reading it during chat.

- Keep experience entries in reverse chronological order. The first one provides the featured employer question.
- Give each new project and role a unique, stable lowercase `id` using letters, numbers and underscores. Chat uses these IDs to link follow-up questions to the right topic. Projects use the groups `full`, `ai` and `web`. The number of gallery cards is calculated separately from the total number of completed projects.
- Use [the HTML template](_template/index.html) for layout changes. Edits made directly to `index.html` are overwritten on the next build.

From the repository root, use Node.js to regenerate the page and check the saved answers, Worker and page together. No package installation is needed for these commands.

```sh
node build.mjs
node --test worker/chat.test.mjs
```

The build creates static HTML, search metadata and an embedded copy of the public data for offline chat. Run `node build.mjs --check` to check for stale output without writing files.

## Deployment

Commit the generated `index.html` with your source changes and push to GitHub Pages as usual. After changing the data or chat logic, also [redeploy the Worker](#redeploy-the-chat-api) from the same checkout. The Worker bundles the JSON when deployed and never accepts profile data from visitors. GitHub Pages and Cloudflare deploy independently.

## Ask Argha

Select **Ask Argha** on [the live portfolio](https://iamarghamallick.github.io) to ask about my background, projects, and experience. For simple questions such as “When is your birthday?” the widget answers directly from the public profile. Other questions go to the Cloudflare Worker at `https://ask-argha.arghamallick.workers.dev/api/ask`. If AI is unavailable, times out, or reaches its limit, the widget matches common questions to saved answers on the visitor’s device.

### Redeploy the chat API

Keep the website on GitHub Pages. Deploy only the chat API to a Cloudflare account with [Workers AI](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/). The Worker uses [Gemma 4](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) through Cloudflare’s AI binding. No separate model key, database, or visitor sign-in is required.

1. Install a current Node.js LTS release with npm. From the repository root, sign in and deploy the Worker.

   ```sh
   npx wrangler@4 login
   npx wrangler@4 deploy --config worker/wrangler.jsonc
   ```

2. If the Worker address changes, update `data-endpoint` on the `portfolio-chat` dialog in `_template/index.html` and run `node build.mjs`. Append `/api/ask` to the address Wrangler prints. The Worker root does not handle questions.

   ```html
   data-endpoint="https://ask-argha.arghamallick.workers.dev/api/ask"
   ```

3. Publish the site changes to GitHub Pages. Test from [the portfolio](https://iamarghamallick.github.io) by asking “What did you build at Cognizant?” and then “Which technologies did you use there?” A saved-answer notice indicates that the API request failed or was limited. Check the URL, the origin, and the Worker’s AI usage.

The production API accepts browser requests from `https://iamarghamallick.github.io`. If you switch domains, update `SITE_ORIGIN` in `worker/wrangler.jsonc` to the exact new origin without a trailing slash and redeploy. Setting `data-endpoint=""` restores local answers only.

### How answers work

- `POST /api/ask` accepts a question of up to 600 characters and up to three topic IDs from the last answer. The Worker can answer direct questions from the profile. For other questions it passes the question and topic IDs to the model with the public facts. The app keeps the transcript in page memory and clears it on reset or reload.
- The model is instructed to answer in my voice, use only the supplied facts, and defer unsupported questions. AI can make mistakes. The site renders plain text and builds links from known sources. It never turns model text into HTML.
- The public endpoint applies a [rate limit](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) of 10 questions per minute per IP per Cloudflare location. Origin checks and rate limits cannot guarantee a spending cap. Monitor [Workers AI usage and pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), especially on a paid plan.

### Testing the Worker locally

[chat/profile.js](chat/profile.js) converts public data into topic summaries, direct answers and local search terms. The Worker and browser use this same code. The tests include simulated model replies and check that a profile edit reaches the HTML, offline assistant and model context.

For a live AI test, sign in to Cloudflare and run `npx wrangler@4 dev --config worker/wrangler.jsonc`. Serve the portfolio with Live Server and temporarily use `http://127.0.0.1:8787/api/ask` as the endpoint, adjusting the port if needed. Local AI requests use your Cloudflare account. Restore the production endpoint before publishing.

## Search and sharing

The title, description and profile JSON-LD are generated from the public data. If the domain changes, also update the canonical and sharing URLs, Worker origin, visitor counter hostname, sitemap and robots file. Each project is in the initial HTML. JavaScript adds the filters.

![Social preview of Argha Mallick's portfolio](images/social-preview.png)

## Contact

- Email: contact.arghamallick@gmail.com
- LinkedIn: https://www.linkedin.com/in/iamarghamallick
- GitHub: https://github.com/iamarghamallick
