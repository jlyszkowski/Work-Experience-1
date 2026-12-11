const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

// Ask the server for the time the form was loaded. We send it back on submit
// so the server can tell how long the visitor took to fill the form in.
let formStart = null;
fetch('/form-start')
  .then((response) => response.json())
  .then((result) => { formStart = result.t; })
  .catch(() => {});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = '';
  statusEl.className = 'form-status';

  const data = { ...Object.fromEntries(new FormData(form)), formStart };

  try {
    const response = await fetch('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || 'Something went wrong.');
    }

    form.reset();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add('form-status--success');
  } catch (error) {
    statusEl.textContent = error.message || 'Something went wrong. Please email hello@calicomedia.co instead.';
    statusEl.classList.add('form-status--error');
  } finally {
    button.disabled = false;
  }
});
