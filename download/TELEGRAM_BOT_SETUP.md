# වචන ක්‍රීඩාව - Telegram Word Game Setup Guide

This guide will walk you through setting up your multiplayer Sinhala word game with Telegram WebApp integration.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Creating a Telegram Bot](#creating-a-telegram-bot)
3. [Setting Up the Web Application](#setting-up-the-web-application)
4. [Deploying to Free Hosting](#deploying-to-free-hosting)
5. [Configuring the Bot](#configuring-the-bot)
6. [Testing the Game](#testing-the-game)

---

## Prerequisites

Before starting, make sure you have:

- A Telegram account
- Node.js 18+ installed
- Git installed
- A free Vercel account (for frontend hosting)
- A free Render account (for WebSocket backend)

---

## Creating a Telegram Bot

### Step 1: Create the Bot with BotFather

1. Open Telegram and search for `@BotFather`
2. Start a conversation and send `/newbot`
3. Follow the prompts:
   - **Bot name**: `Word Game Sinhala` (or any name you prefer)
   - **Bot username**: `YourWordGameBot` (must end with `bot`)

4. BotFather will give you a **Bot Token**. Save this token securely!
   ```
   Example token: 1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

### Step 2: Configure Bot Commands

Send these commands to BotFather to set up the bot menu:

```
/setcommands
```

Then paste:
```
start - Start a new game or join with code
help - How to play the game
rules - Game rules and scoring
```

### Step 3: Set Bot Description

```
/setdescription
```

Paste:
```
🎮 වචන ක්‍රීඩාව - Multiplayer Sinhala Word Game

Fill 6 categories with words starting from a selected letter. Compete with friends in real-time!

Categories:
👩 ගැහැනු (Girls' names)
👨 පිරිමි (Boys' names)
🌸 මල් (Flowers)
🍎 පලතුරු (Fruits)
🐕 සත්තු (Animals)
🏙️ නගර (Cities)

Play with 3-12 players. First to finish triggers a 20-second countdown!
```

---

## Setting Up the Web Application

### Step 1: Clone or Download the Project

```bash
# If you have the project files, navigate to the project directory
cd word-game
```

### Step 2: Install Dependencies

```bash
bun install
```

### Step 3: Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="file:./db/custom.db"

# Telegram Bot (optional for development)
TELEGRAM_BOT_TOKEN="your_bot_token_here"
```

### Step 4: Initialize the Database

```bash
bunx prisma generate
bunx prisma db push
```

### Step 5: Run Locally for Testing

```bash
# Start the WebSocket service (in one terminal)
cd mini-services/game-service && bun run dev

# Start the Next.js app (in another terminal)
bun run dev
```

The app will be available at `http://localhost:3000`

---

## Deploying to Free Hosting

### Option A: Vercel (Frontend) + Render (WebSocket Backend)

#### Deploy Frontend to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `bun run build`
   - **Output Directory**: `.next`

6. Add environment variables:
   - `DATABASE_URL` = `file:./db/custom.db` (or use a cloud database)

7. Click "Deploy"

Your app will be live at `https://your-app.vercel.app`

#### Deploy WebSocket Backend to Render

1. Go to [render.com](https://render.com) and sign in
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `word-game-ws`
   - **Root Directory**: `mini-services/game-service`
   - **Runtime**: Node
   - **Build Command**: `npm install && npx prisma generate --schema=../../prisma/schema.prisma`
   - **Start Command**: `node index.ts`

5. Add environment variables:
   - `DATABASE_URL` = (use a PostgreSQL connection string from Render or SQLite)

6. Click "Create Web Service"

Your WebSocket service will be at `https://word-game-ws.onrender.com`

### Option B: Railway (All-in-One)

1. Go to [railway.app](https://railway.app)
2. Create a new project
3. Add a PostgreSQL database
4. Deploy your Next.js app
5. Set the WebSocket service as a separate service

---

## Configuring the Bot

### Step 1: Set the WebApp URL

In your deployed frontend, you need to configure the WebSocket connection to point to your Render backend.

Update the WebSocket connection in `src/store/gameStore.ts`:

```typescript
// For production, use your Render URL
const socket = io('https://your-ws-service.onrender.com', {
  transports: ['websocket', 'polling'],
});
```

### Step 2: Create the Bot Script

Create a file called `bot.js` in your project root:

```javascript
const TelegramBot = require('node-telegram-bot-api');

// Replace with your bot token
const token = 'YOUR_BOT_TOKEN';
const bot = new TelegramBot(token, { polling: true });

// Your deployed WebApp URL
const WEBAPP_URL = 'https://your-app.vercel.app';

// Handle /start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  
  bot.sendMessage(chatId, '🎮 වචන ක්‍රීඩාව - Word Game', {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '🎮 Play Game',
            web_app: { url: WEBAPP_URL }
          }
        ],
        [
          {
            text: '📖 How to Play',
            callback_data: 'help'
          }
        ]
      ]
    }
  });
});

// Handle /help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  
  const helpText = `
🎮 *How to Play*

1. *Create a Game*: Tap "Create New Game" and share the 6-character code with friends
2. *Join a Game*: Enter the game code to join
3. *Wait for Players*: Need at least 3 players to start
4. *Play Rounds*: Fill 6 categories with words starting from the selected letter
5. *Vote*: Judge other players' answers as valid or invalid
6. *Score*: Unique words = 10 points, duplicate words = 5 points

*Categories:*
👩 ගැහැනු - Girls' names
👨 පිරිමි - Boys' names  
🌸 මල් - Flowers
🍎 පලතුරු - Fruits
🐕 සත්තු - Animals
🏙️ නගර - Cities
  `;
  
  bot.sendMessage(chatId, helpText, { parse_mode: 'Markdown' });
});

// Handle callback queries
bot.on('callback_query', (query) => {
  const chatId = query.message.chat.id;
  
  if (query.data === 'help') {
    bot.sendMessage(chatId, 'Tap "Play Game" to start!', {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🎮 Play Game',
              web_app: { url: WEBAPP_URL }
            }
          ]
        ]
      }
    });
  }
});

console.log('Bot is running...');
```

### Step 3: Deploy the Bot

#### Option 1: Run on a VPS/Server

```bash
npm install node-telegram-bot-api
node bot.js
```

#### Option 2: Use Render as a Background Worker

1. Create a new Background Worker on Render
2. Point to the same repository
3. Set start command: `node bot.js`
4. Add `TELEGRAM_BOT_TOKEN` environment variable

#### Option 3: Use Telegram Webhooks (Serverless)

For serverless deployment, you can set up a webhook that receives updates from Telegram.

---

## Setting Up Deep Links

You can create deep links that allow users to join games directly:

```
https://t.me/YourBotUsername?startapp=GAMECODE
```

In your app, handle the `start_param`:

```typescript
// In your TelegramContext or main page
const startParam = WebApp.initDataUnsafe?.start_param;

if (startParam) {
  // Auto-join the game with code = startParam
  joinGame({ code: startParam, ... });
}
```

---

## Database Options

### SQLite (Development/Small Scale)

The default setup uses SQLite, which is fine for development or small deployments.

### PostgreSQL (Production)

For production, use a managed PostgreSQL database:

1. **Render PostgreSQL** (Free tier available)
2. **Supabase** (Free tier: 500MB)
3. **Neon** (Free tier: 512MB)
4. **Railway PostgreSQL**

Update your `.env`:

```env
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
```

Then run:

```bash
bunx prisma generate
bunx prisma db push
```

---

## Testing the Game

### Test Locally

1. Start both services (frontend and WebSocket)
2. Open `http://localhost:3000` in multiple browser tabs
3. Create a game in one tab
4. Join the game in another tab using the code
5. Test the full game flow

### Test in Telegram

1. Open your bot in Telegram
2. Send `/start`
3. Tap "Play Game"
4. The WebApp will open inside Telegram
5. Test with multiple Telegram accounts

---

## Troubleshooting

### WebSocket Connection Issues

If WebSocket doesn't connect in production:
- Check CORS settings on your WebSocket server
- Ensure the URL in `gameStore.ts` is correct
- Check if Render/Railway is running the service

### Database Errors

If you get database connection errors:
- Verify `DATABASE_URL` environment variable
- For PostgreSQL, ensure the database is running
- Check if Prisma client is generated (`bunx prisma generate`)

### Telegram WebApp Not Loading

- Verify the WebApp URL is accessible publicly
- Check if HTTPS is enabled (required for Telegram)
- Look for errors in browser console

### Theme Not Applying

- Ensure Telegram WebApp SDK is loaded
- Check `data-theme` attribute is set on `<html>`
- Verify CSS variables are defined

---

## Architecture Overview

```
┌─────────────────┐     WebSocket      ┌─────────────────┐
│   Telegram      │◄──────────────────►│   WebSocket     │
│   WebApp        │                    │   Server        │
│   (Next.js)     │                    │   (Port 3003)   │
└────────┬────────┘                    └────────┬────────┘
         │                                      │
         │ HTTP                                 │
         │                                      │
         ▼                                      ▼
┌─────────────────────────────────────────────────────────┐
│                    Database (SQLite/PostgreSQL)         │
│   - Games                                               │
│   - Players                                             │
│   - Rounds                                              │
│   - Answers                                             │
│   - Votes                                               │
└─────────────────────────────────────────────────────────┘
```

---

## Support

For issues or questions:
1. Check the browser console for errors
2. Check the server logs for WebSocket issues
3. Verify all environment variables are set correctly
4. Ensure database migrations are applied

---

## License

This project is open source. Feel free to modify and distribute.

---

Happy Gaming! 🎮
