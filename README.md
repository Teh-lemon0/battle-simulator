# Battle Simulator

A draft battle simulator you can run with friends in the browser. No accounts, no names, only the drafts.

- 5v5 snake drafts (open crossover, animals with size slots, single show, food, custom), with an "Add random pick" button
- Six stats per pick (STR, INT, AGI, SPD, CON, VIT) that drive real random rolls, plus a power cap and "each universe once" that are enforced at pick time
- Combat scoring (last team standing) or food scoring (most eaten and most enjoyed)
- A SNES-style pixel battle replay where fighters walk up to each other over a scrolling background (Space plays or pauses, Right arrow skips ahead)
- Series codes: start a series, send the invite link, and everyone with it sees the same drafts and record live. Several series can be kept on one device, each with a private nickname
- Works offline once opened and can be installed like an app (Install button, or Share, Add to Home Screen on iPhone)
- Bring your own AI, three ways. Copy and paste is made smooth: the prompt is copied for you, one click opens Claude or ChatGPT with it filled in, and the answer is picked up from your clipboard when you return (random picks and sprites take one round trip instead of several). Or add your own Claude, ChatGPT or Gemini key in AI settings (kept in the browser) and everything happens by itself with stories streaming in. Or use the connector.
- Optional team names per series, a QR code for the invite link, and chiptune sound effects in the replay
- Download or copy a whole series or any single writeup
- Optional edit reports: people can opt in to share what they change in the AI's stat blocks (no names)

## Setup

1. Create a Firebase project, add a Firestore database and paste `firestore.rules` into its Rules tab.
2. Add a web app in Firebase project settings and paste its config into `config.js`.
3. Turn on GitHub Pages for this repository (Settings, Pages, deploy from the `main` branch).
