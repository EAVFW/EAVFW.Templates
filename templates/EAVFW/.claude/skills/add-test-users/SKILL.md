---
name: add-test-users
description: Add, change or remove the people you can sign in as on this machine. Use when somebody asks for a test user, a developer user, or a user with a certain role.
---

# Add test users

The people are in one file, `apps/__EAVFW__.AppHost/testusers.json`. The AppHost adds them to the database and gives them their roles when it starts.
<!--#if (isMicrosoft) -->
They are also in the Microsoft tenant on this machine, so they are on the page of "Sign in with Microsoft".
<!--#endif -->

1. Add one object for each person:

   ```json
   { "name": "Kim Example", "email": "kim@example.test", "jobTitle": "Sales", "roles": ["System Administrator"] }
   ```

   - `email` finds the person, and is used once. Use an address that ends in `.test`, never the address of a real person.
   - `roles` has the names of security roles that exist, or `[]`. A new app has one: `System Administrator`. If the app needs another, make it first in the app, under **Security Roles** and **Security Role Permissions**.
<!--#if (isMicrosoft) -->
   - `jobTitle` is only shown at sign-in.
<!--#else -->
   - `jobTitle` is only for whoever reads the file.
<!--#endif -->

2. Start again. The file is read when the AppHost starts, so it is not enough to restart one resource.

   ```bash
   aspire stop
   aspire start
   aspire wait __databaseName__-portal --status up --timeout 600
   ```

3. Check:

   ```bash
   aspire logs __databaseName__-model --search "test user"
   ```

   The line `[EAVFW TEST USERS READY]` lists everybody. An error says what is wrong, for example that a role does not exist.

4. Tell the person who asked which address to sign in with, at http://localhost:5100.

A person you take out of the file stays in the database: delete the user in the app too. Test users are for this machine only: they are not part of the app on a server.
