---
name: look-at-the-app
description: See if the app runs, where it is and what it logs. Use before you say that a change works, and when the app does not start, does not answer or shows an error.
---

# Look at the app

Run the commands from the root. If the `aspire` MCP server of `.mcp.json` is connected, `list_resources`, `list_console_logs`, `list_structured_logs` and `list_traces` give the same.

1. What runs, and at which address:

   ```bash
   aspire describe
   ```

   If no AppHost is running: `aspire start`. The first start installs the npm packages and builds the portal, and takes several minutes. Wait for it:

   ```bash
   aspire wait __databaseName__-portal --status up --timeout 600
   ```

2. Is it healthy:

   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5100/health
   ```

   `200` is good. The page itself is http://localhost:5100.

3. Read the log of the part that is wrong:

   ```bash
   aspire logs __databaseName__-portal --tail 50
   aspire logs __databaseName__-model --tail 50
   aspire logs __databaseName__-portal-eav-build --include-hidden --tail 50
   ```

   | Resource | What it does |
   | --- | --- |
   | `__databaseName__-portal` | The app: the API and the built portal |
   | `__databaseName__-portal-next-dev` | The portal with hot reload, for work on its code |
   | `__databaseName__-model` | Makes the tables |
   | `__databaseName__-portal-npm-install`, `__databaseName__-portal-eav-build` | Install the npm packages and build the portal. Hidden when they are done |
<!--#if (isMicrosoft) -->
   | `microsoft-tenant` | Microsoft sign-in on this machine |
<!--#endif -->
   | `mail-server` | Catches all mail the app sends |

   A resource that waits, waits for one that is not ready. Read the log of that one.

4. After a change:

   | You changed | Do |
   | --- | --- |
   | the portal in `src` of the app | Nothing. Open the address of `__databaseName__-portal-next-dev` |
   | C# code of the app | `aspire resource __databaseName__-portal rebuild` |
   | the manifest, the AppHost, or test users | `aspire stop`, and `aspire start` |

The test signs in with a browser, saves a record and puts pictures in `screenshots`. Stop the app first: `aspire stop`, and then `dotnet test tests/__EAVFW__.AppHost.Tests`.
