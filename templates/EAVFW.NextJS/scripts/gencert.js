#!/usr/bin/env node
// Makes .cert/localhost.pfx, for the launch profile that opens https://local-__EAVFW__-__MainApp__.
// The http launch profile does not need it. Without openssl nothing is made, and that is not an error.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const folder = path.join(__dirname, '..', '.cert');

function findOpenssl() {
    const candidates = ['openssl'];

    if (process.platform === 'win32') {
        // Git for Windows comes with openssl, outside of PATH.
        const git = spawnSync('git', ['--exec-path'], { encoding: 'utf8' });
        if (git.status === 0) {
            candidates.push(path.join(git.stdout.trim(), '..', '..', '..', 'usr', 'bin', 'openssl.exe'));
        }
    }

    return candidates.find(command => spawnSync(command, ['version']).status === 0);
}

if (fs.existsSync(path.join(folder, 'localhost.pfx'))) {
    console.log('There is a certificate in .cert already. Delete .cert/localhost.pfx to make a new one.');
    process.exit(0);
}

const openssl = findOpenssl();

if (!openssl) {
    console.log('No certificate made, because openssl is not here. The http launch profile works without it.');
    process.exit(0);
}

[
    ['req', '-x509', '-nodes', '-new', '-sha256', '-days', '1024', '-newkey', 'rsa:2048', '-keyout', 'RootCA.key', '-out', 'RootCA.pem', '-subj', '/C=US/CN=__EAVFW__-__MainApp__-ROOT-CA'],
    ['x509', '-outform', 'pem', '-in', 'RootCA.pem', '-out', 'RootCA.crt'],
    ['req', '-new', '-nodes', '-newkey', 'rsa:2048', '-keyout', 'localhost.key', '-out', 'localhost.csr', '-subj', '/C=US/ST=YourState/L=YourCity/O=__EAVFW__-__MainApp__-Certificates/CN=localhost'],
    ['x509', '-req', '-sha256', '-days', '1024', '-in', 'localhost.csr', '-CA', 'RootCA.pem', '-CAkey', 'RootCA.key', '-CAcreateserial', '-extfile', 'domains.ext', '-out', 'localhost.crt'],
    ['pkcs12', '-export', '-in', 'localhost.crt', '-inkey', 'localhost.key', '-out', 'localhost.pfx', '-certfile', 'RootCA.pem', '-passout', 'file:password'],
].forEach(args => {
    const result = spawnSync(openssl, args, { cwd: folder, encoding: 'utf8' });

    if (result.status !== 0) {
        console.error(result.stderr || String(result.error));
        process.exit(1);
    }
});

console.log('Made .cert/localhost.pfx. To use it, trust .cert/RootCA.crt and add this line to the hosts file:');
console.log('127.0.0.1 local-__EAVFW__-__MainApp__');
