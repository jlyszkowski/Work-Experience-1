const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_FILL_MS = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

// The contact page asks for this when it loads. We compare against it on submit.
app.get('/form-start', (req, res) => {
  res.json({ t: Date.now() });
});

app.post('/contact', (req, res) => {
  // Honeypot: real people never see this field, so a value means a bot.
  // Reply with success anyway so the bot has no reason to adapt.
  if (req.body.website) {
    return res.json({ ok: true });
  }

  // Timing: nobody fills in a name, email and message in under 3 seconds.
  // A missing or invalid start time means the bot never loaded the page.
  const start = Number(req.body.formStart);
  if (!Number.isFinite(start) || start <= 0 || Date.now() - start < MIN_FILL_MS) {
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
