#!/usr/bin/env node
// Run by "dotnet new eavfw": deletes the script that contains the SendGrid API key, and then itself.
const fs = require('fs');
const path = require('path');

fs.rmSync(path.join(__dirname, 'set-mail-password.js'), { force: true });
fs.rmSync(__filename, { force: true });
