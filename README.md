# For Helmut

A static, browser-based interactive New Year's gift built for desktop Google Chrome.

## Features

- **Opening Tandem chat** — phone message sequence synced to your live system clock and date, with a dynamic typing indicator (`Helmut is typing…` / `Karina is typing…`).
- **Interactive room** — explorable 2D room with smooth walking, collision bounds, live time-of-day window lighting, and expressive Helmut dialogue portraits (`neutral`, `happy`, `excited`, `smirk`, `thinking`, `determined`, `shocked`, `annoyed`).
- **Virtual Windows 11 desktop** featuring:
  - **Command Prompt** with interactive slash commands and full-terminal binary dissolve animations.
  - **Google Chrome** with Tandem chat, Matan Even YouTube channel, static Kanban to-dos board, Amazon search tab, and the New Year's letter.
  - **Telegram Desktop** with the **Волна на двоих** channel, 16 tracks (October 7 – December 21), original covers, reactions, and persistent random autoplay across screens.
  - **TETR.IO** playable 40-lines mini-game with a clean blue gradient backdrop.
  - **Rainbow Six Siege** launch modal.
- **Fireworks finale** triggered after reading the New Year's letter and stepping away from the PC.

## Clone & Run Locally (Windows)

Make sure you have [Git](https://git-scm.com/download/win) and [Node.js](https://nodejs.org/) (v20.19+ or v22+ LTS) installed, then open **PowerShell** or **Command Prompt** and run:

```powershell
git clone https://github.com/forplanneronly-svg/digital-card.git
cd digital-card
npm install
npm run dev
```

After that, open `http://localhost:3000` in Google Chrome.
