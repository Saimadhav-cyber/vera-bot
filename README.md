# Vera Bot — magicpin AI Challenge

A stateful chat bot that composes high-compulsion merchant messages using four context layers.

## Files
```
vera-bot/
├── server.js          ← Express backend + secure Anthropic proxy
├── package.json       ← dependencies
├── .replit            ← Replit config
└── public/
    └── index.html     ← Full frontend (no framework needed)
```

## Local run
```bash
npm install
ANTHROPIC_API_KEY=sk-ant-... node server.js
# open http://localhost:3000
```

## Replit deploy
1. Create new Replit → "Import from GitHub" or paste files manually
2. Add Secret: ANTHROPIC_API_KEY = sk-ant-...
3. Click Run
4. Click Deploy → Cloud Run
