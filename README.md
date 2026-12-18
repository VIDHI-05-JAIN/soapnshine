# Soap N Shine

Handmade soap storefront. Vite + vanilla JS, WhatsApp ordering, animated hero, auto-deployed to Netlify from GitHub.

## Change a price
Edit `price` in `src/data/products.json` and push to `main`. CI validates and deploys in about a minute.

## Run locally
```bash
npm install
npm run dev
```

## Use the Claude plugin (Claude Code)
```
/plugin marketplace add anthropics/claude-plugins-official
/plugin install frontend-design@claude-plugins-official
```
`.claude/settings.json` already lists both, so Claude Code in this folder offers them automatically. `CLAUDE.md` holds the project rules.

## One-time deploy setup
1. `git init -b main && git add . && git commit -m "Soap N Shine"`
2. `gh repo create soapnshine --private --source=.` (don't push yet)
3. Add secrets (`gh secret set NAME` or repo Settings → Secrets → Actions): `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`, and optionally `ANTHROPIC_API_KEY` for the `@claude` workflow.
4. In Netlify turn off its own builds (Continuous deployment → Stop builds).
5. `git push -u origin main`

Pull requests get a preview URL; merges to `main` go live.

## Custom domain
Netlify → Domain management → add your domain. At your registrar: `A @ 75.2.60.5` and `CNAME www soap-n-shine.netlify.app` (use the values Netlify shows if they differ), then provision the HTTPS certificate.
