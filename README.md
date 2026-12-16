# Battle Simulator

A draft battle simulator you can run with friends in the browser.

- 5v5 snake drafts (open crossover, animals with size slots, single show, food, custom)
- Five stats per pick (STR, INT, AGI, SPD, CON) that drive real random rolls
- Combat scoring (last team standing) or food scoring (most eaten and most enjoyed)
- A SNES-style pixel battle replay of every fight
- Series codes: start a series, share the code or invite link, and everyone with it sees the same drafts and record live
- Bring your own AI: stat lookups, sprites and stories show a prompt to copy into any AI chat, then you paste the answer back. Or open AI settings and paste an Anthropic API key (kept in the browser) so the app asks the AI for you
- Optional edit reports: people can opt in to share what they change in the AI's stat blocks (no names), and AI settings has a button to copy them for an AI to summarize

No accounts and no names are stored, only the drafts in each series.

## Setup

1. Create a Firebase project, add a Firestore database and paste `firestore.rules` into its Rules tab.
2. Add a web app in Firebase project settings and paste its config into `config.js`.
3. Turn on GitHub Pages for this repository (Settings, Pages, deploy from the `main` branch).
