// Node.js entry point. Cloudflare uses worker.mjs with the same API and page routes.
require('dotenv').config();
const path = require('node:path');
const express = require('express');
const app = require('./api');
const { aliases, home } = require('./page-routes');

for (const [url, file] of Object.entries(aliases)) {
  app.get(url, (req, res) => res.sendFile(path.join(__dirname, 'public', file)));
}
app.get('/', (req, res) => res.redirect(home));
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'allow' }));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection:', err);
});

const PORT = process.env.PORT || 3000;
module.exports = app;
if (require.main === module) app.listen(PORT, () => console.log(`UnitBattle server running on port ${PORT}`));
