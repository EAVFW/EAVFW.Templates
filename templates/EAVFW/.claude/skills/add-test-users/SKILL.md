---
name: add-test-users
description: Add, change or remove the people you can sign in as on this machine. Use when somebody asks for a test user, a developer user, or a user with a certain role.
---

# Add test users

The people are in one file, `apps/__EAVFW__.AppHost/testusers.json`. The AppHost adds them to the database and gives them their roles when it starts.
<!--#if (isMicrosoft) -->
They are also in the Microsoft tenant on this machine, so they are on the page of "Sign in with Microsoft".
<!--#endif -->

1. Decide the role of each person. A new app has one role, `System Administrator`, which may do everything. A person without a role can sign in, but sees no records. For anything else, such as "a sales manager" or "someone who can only read", [make the role](#make-a-role) first, while the app runs.

2. Add one object for each person:

   ```json
   { "name": "Kim Example", "email": "kim@example.test", "jobTitle": "Sales Manager", "roles": ["Sales Manager"] }
   ```

   - `email` finds the person, and is used once. Use an address that ends in `.test`, never the address of a real person.
   - `roles` has the names of security roles that exist, or `[]`. It decides what the person may do.
<!--#if (isMicrosoft) -->
   - `jobTitle` is only shown at sign-in. It gives no rights.
<!--#else -->
   - `jobTitle` is only for whoever reads the file. It gives no rights.
<!--#endif -->

3. Start again. The file is read when the AppHost starts, so it is not enough to restart one resource.

   ```bash
   aspire stop
   aspire start
   aspire wait __databaseName__-portal --status up --timeout 600
   ```

4. Check:

   ```bash
   aspire logs __databaseName__-model --search "test user"
   ```

   The line `[EAVFW TEST USERS READY]` lists everybody. An error says what is wrong, for example that a role does not exist.

5. Tell the person who asked which address to sign in with, at http://localhost:5100, and what each role may do.

Test users are for this machine only: they are not part of the app on a server.

## Make a role

A role is a record in the database, with one permission for each thing it may do. The name of a permission is the plural name of an entity and an action:

| Permission | The person can |
| --- | --- |
| `CustomersReadGlobal` | see all customers |
| `CustomersRead` | see the customers they own |
| `CustomersCreate`, `CustomersUpdate` | make, change customers |

If it is not clear which entities a role is for, ask. Someone who can only read gets `ReadGlobal`, and nothing else.

By hand: sign in as `__userEmail__`, make the role in **Security Roles** and save. Then use **New Security Role Permission** on its tab **Permissions**, once for each permission.

With many permissions, sign in as `__userEmail__` in a browser and run this in the console of the page. If you cannot use a browser, give the script to the person who asked, and wait until the role is there. Change the first two lines. The pattern here gives a role that reads everything, also users and environment variables. `/^(Customers|Orders)ReadGlobal$/` reads two entities only, and `/^(Customers|Orders)(ReadGlobal|Create|Update)$/` also makes and changes them.

```js
const name = 'Read Only'
const pattern = /ReadGlobal$/

const add = async (entity, record) => {
  const answer = await fetch(`/api/entities/${entity}/records`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(record),
  })
  if (!answer.ok) throw new Error(await answer.text())
  return (await answer.json()).id
}
const answer = await fetch('/api/entities/Permissions?$select=id,name&$top=1000')
const permissions = (await answer.json()).items.filter((permission) => pattern.test(permission.name))
if (permissions.length === 0) throw new Error('No permission has such a name')
const role = await add('SecurityRoles', { name })
for (const permission of permissions)
  await add('SecurityRolePermissions', { securityroleid: role, permissionid: permission.id })
console.log(name, permissions.map((permission) => permission.name))
```

The role is only in the database on this machine. Somebody else who starts the app must make it too: until then, the log says that the app has no such role.

## Remove a person or a role

The AppHost only adds. What you take out of the file stays in the database, so delete it in the app too, as `__userEmail__`: select the row and press **Delete**.

- A role of a person: the row in **Security Role Assignments**.
- A person: first take them out of the file. Then delete their rows in **Security Role Assignments**, in http://localhost:5100/entities/signin/ and last in http://localhost:5100/entities/systemuser/. The last two are not in the navigation. The user cannot be deleted while a row still points at it.
