// Simple mock LMArena bridge for local smoke tests
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
app.use(bodyParser.json());
app.post('/v1/chat/completions', (req, res) => {
  // echo back a predictable response
  const messages = req.body?.messages || [];
  const last = messages.length ? messages[messages.length-1] : { role: 'user', content: 'hello' };
  res.json({ id: 'mock-1', model: req.body.model || 'mock', choices: [{ message: { role: 'assistant', content: `Echo: ${last.content}` } }], usage: {} });
});
app.get('/health', (_req, res) => res.json({ ok: true }));
const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`mock_bridge listening on ${port}`));
