# Battle Simulator connector

A tiny remote MCP server so people can use their own AI assistant (no API key) with the app.

1. Create a free Cloudflare account, then Workers & Pages, Create, Worker.
2. Paste `worker.js` into the Worker's editor and deploy.
3. Put the worker URL (for example `https://battle-sim.yourname.workers.dev`) in `config.js` as `CONNECTOR_URL`.
4. Publish `firestore.rules` in Firebase (it must allow the `requests` and `reports` collections).

In the app, AI settings shows a per-series link to add as a custom connector in an AI assistant.
Then say "Answer my Battle Simulator requests" in the assistant whenever the app says it is waiting.
