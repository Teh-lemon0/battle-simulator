// Battle Simulator connector: a tiny remote MCP server (Cloudflare Worker).
// URL shape: https://YOUR-WORKER.workers.dev/mcp/YOURSERIESCODE
// The series code in the URL is the only credential, same as the app. No secrets live here:
// the Firebase web key below is public and firestore.rules decides what it can touch.
const PROJECT = 'battle-simulator-88f67', KEY = 'AIzaSyBQUTiVF1ChLJj4dEZa0PJbt6ZPculFQ_o';
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...H, 'content-type': 'application/json' } });
const dec = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
async function fs(path, opts) {
  const r = await fetch(`${DOCS}/${path}${path.includes('?') ? '&' : '?'}key=${KEY}`, opts);
  if (!r.ok) throw new Error('Firestore said ' + r.status);
  return r.json();
}
const TOOLS = [
  { name: 'list_requests', description: 'List the pending requests from the Battle Simulator app. Each has an id, the reply type (JSON only, or a plain text story) and a prompt to follow exactly.', inputSchema: { type: 'object', properties: {} } },
  { name: 'submit_answer', description: 'Send your answer to one request. For a JSON request, send only the JSON object. For a story, send only the story.', inputSchema: { type: 'object', properties: { id: { type: 'string' }, answer: { type: 'string' } }, required: ['id', 'answer'] } },
  { name: 'read_edit_reports', description: 'Read the edit reports: what people changed in AI-written stat blocks, plus their notes. Use this to summarize what to improve.', inputSchema: { type: 'object', properties: {} } },
  { name: 'leave_report', description: 'Leave a short report for the app developer, such as stats that keep needing correction or prompt changes that would help.', inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] } }
];
async function call(code, name, a = {}) {
  if (name === 'list_requests') {
    const j = await fs(`series/${code}/requests?pageSize=50`);
    const d = (j.documents || []).filter(x => dec(x.fields.status) === 'pending');
    if (!d.length) return 'No pending requests.';
    return d.map(x => `REQUEST ${x.name.split('/').pop()} (reply type: ${dec(x.fields.kind) === 'json' ? 'JSON only' : 'plain text story'})\n${dec(x.fields.prompt)}`).join('\n\n=====\n\n');
  }
  if (name === 'submit_answer') {
    const id = String(a.id || '').replace(/[^A-Za-z0-9]/g, '');
    if (!id || !a.answer) throw new Error('id and answer are required');
    await fs(`series/${code}/requests/${id}?updateMask.fieldPaths=answer&updateMask.fieldPaths=status&currentDocument.exists=true`, {
      method: 'PATCH', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fields: { answer: { stringValue: String(a.answer) }, status: { stringValue: 'answered' } } }) });
    return 'Answer delivered. The app will continue by itself.';
  }
  if (name === 'read_edit_reports') {
    const j = await fs(`series/${code}/reports?pageSize=300`);
    const rows = (j.documents || []).map(x => { const o = {}; for (const [k, v] of Object.entries(x.fields || {})) o[k] = dec(v); return o; }).sort((p, q) => (p.t || 0) - (q.t || 0));
    return rows.length ? rows.map(r => JSON.stringify(r)).join('\n') : 'No reports yet.';
  }
  if (name === 'leave_report') {
    if (!a.text) throw new Error('text is required');
    await fs(`series/${code}/reports`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fields: { pick: { stringValue: '(AI report)' }, note: { stringValue: String(a.text).slice(0, 2000) }, t: { integerValue: String(Date.now()) }, changed: { integerValue: '0' } } }) });
    return 'Report saved.';
  }
  throw new Error('Unknown tool ' + name);
}
export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    const m = new URL(req.url).pathname.match(/^\/mcp\/([A-Z0-9]{12,20})$/);
    if (!m) return new Response('Battle Simulator connector. Use /mcp/YOURSERIESCODE', { headers: H });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: H });
    let b; try { b = await req.json(); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Bad JSON' } }, 400); }
    if (b.id === undefined) return new Response(null, { status: 202, headers: H });
    const ok = result => json({ jsonrpc: '2.0', id: b.id, result });
    if (b.method === 'initialize') return ok({ protocolVersion: (b.params && b.params.protocolVersion) || '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'battle-simulator', version: '1.0.0' } });
    if (b.method === 'ping') return ok({});
    if (b.method === 'tools/list') return ok({ tools: TOOLS });
    if (b.method === 'tools/call') {
      try { return ok({ content: [{ type: 'text', text: await call(m[1], b.params.name, b.params.arguments) }] }); }
      catch (e) { return ok({ content: [{ type: 'text', text: String(e.message || e) }], isError: true }); }
    }
    return json({ jsonrpc: '2.0', id: b.id, error: { code: -32601, message: 'Method not found' } });
  }
};
