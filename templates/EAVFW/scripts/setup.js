#!/usr/bin/env node
// Run by "dotnet new eavfw". You can run the last part again: node scripts/setup.js finish
const { execSync, spawnSync } = require('child_process');
const path = require('path');

process.chdir(path.join(__dirname, '..'));

function run(command) {
    console.log('> ' + command);
    execSync(command, { stdio: 'inherit' });
}

function commit(message) {
    run('git add .');

    if (spawnSync('git', ['diff', '--cached', '--quiet']).status === 0) {
        return;
    }

    // Git needs a name and a mail address for a commit. A new machine may not have them yet.
    if (spawnSync('git', ['var', 'GIT_AUTHOR_IDENT']).status !== 0) {
        console.log('No commit made: git does not know who you are. Set user.name and user.email with "git config", and commit the files.');
        return;
    }

    run(`git commit --quiet -m "${message}"`);
}

const steps = {
    start() {
        run('git init --quiet --initial-branch=main');
        commit('thanks for using EAVFW');
    },

    finish() {
//#if (!skipPortal)
        run('npm run eavfw-nextjs');
//#endif
//#if (!skipRestoreNoCache)
        run('dotnet tool restore');
//#endif
//#if (generatesManifest)
        run('dotnet eavfw generate');
//#endif
//#if (!skipRestoreNoCache)
        run('dotnet eavfw skill');
//#endif
//#if (!skipGitCommit)
//#if (!skipPortal)
        commit('feat: Added Frontend Portal');
//#else
        commit('feat: Added extensions');
//#endif
//#endif
    },
};

const step = steps[process.argv[2] || 'finish'];

if (!step) {
    console.error('Use: node scripts/setup.js [start|finish]');
    process.exit(1);
}

try {
    step();
} catch (error) {
    // The command has written what is wrong.
    process.exit(error.status || 1);
}
