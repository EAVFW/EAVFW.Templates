#!/usr/bin/env node
// Run by "dotnet new eavfw" when it is given a SendGrid API key, and deleted right after.
// The key goes to the user secrets of the app through standard input, so it is not in the list of processes.
const { spawnSync } = require('child_process');

const result = spawnSync('dotnet', ['user-secrets', 'set', '--id', '__UserSecretsId__'], {
    input: JSON.stringify({ 'Smtp:Password': '__sendgrid_api_token__' }),
    stdio: ['pipe', 'ignore', 'inherit'],
});

if (result.status === 0) {
    console.log('The SendGrid API key is in the user secrets of the app.');
}

process.exit(result.status === null ? 1 : result.status);
