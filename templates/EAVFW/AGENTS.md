# __EAVFW__

An EAVFW app. The data model is in `src/__EAVFW__.Models/manifest.json`, and the tables, the C# classes, the API and the portal are made from it. Most changes are a change in that file and no code.

For work on this app, use the skill `eavfw`. It is in `.claude/skills/eavfw` and `.agents/skills/eavfw`. If it is not there, run `dotnet tool restore` and `dotnet eavfw skill`.

The app is `__databaseName__-portal` in the dashboard, and its model `__databaseName__-model`. The app is at http://localhost:5100 and the dashboard at http://localhost:15100. Docker must be running. The first start takes several minutes. `aspire start` is the only way to start: do not start the app or `next dev` by themselves.
<!--#if (!hasSecurityModel) -->

This app is made without `EAVFW.Extensions.SecurityModel`: it has no users, no sign-in and no tables until you add them. So `[variables('audit')]`, test users and permissions in the skill are not for this app. README.md says how to make the tables.
<!--#endif -->

## What to edit

| Edit | For |
| --- | --- |
| `src/__EAVFW__.Models/manifest.json` | Entities, attributes, forms, views, navigation. `manifest.schema.json` has the words |
| `src/__EAVFW__.BusinessLogic` | C# plugins that run when a record is saved |
| `apps/__EAVFW__.__MainApp__/Startup.cs` | Services, sign-in, your own endpoints |
| `apps/__EAVFW__.__MainApp__/src/extensions` | Your own controls, commands and pages in the portal. `README.md` there has examples |
| `apps/__EAVFW__.__MainApp__/src/settings.ts` | Name, language and ways to sign in |
| `apps/__EAVFW__.AppHost/AppHost.cs` | What starts together with the app |

These are made for you. Do not edit them, and do not commit those that git ignores:

- `src/__EAVFW__.Models/obj/manifest.g.json`, by `dotnet eavfw generate`. Read it to see the complete model, with the names the API uses.
- `src/__EAVFW__.Models/Generated`, the C# classes of the entities, by the build.
- `apps/__EAVFW__.__MainApp__/.next` and `wwwroot`, the built portal.
- `.claude/skills/eavfw` and `.agents/skills/eavfw`, by `dotnet eavfw skill`. Commit them.
- `src/__EAVFW__.Models/manifests`, earlier versions of the model. Commit them, never change them, and put nothing else there.

`Startup.g.cs` comes from the template. Put your own code in `Startup.cs`.
<!--#if (hasSecurityModel) -->

## Sign in

<!--#if (isMicrosoft) -->
Go to http://localhost:5100, press **Sign in with Microsoft** and pick `__userEmail__`. It is a tenant on this machine, `microsoft-tenant` in the dashboard: no account, no password.

`Startup.cs` sets up the sign-in, and `src/settings.ts` of the app has the buttons on the sign-in page. On a server the settings `EAVEasyAuth__MicrosoftEntraId__TenantId`, `ClientId` and `ClientSecret` are for a real tenant: see README.md.
<!--#else -->
Go to http://localhost:5100, write `__userEmail__` and press **Send me a link**. The link is in a mail, in the web page of `mail-server` in the dashboard.
<!--#endif -->

The people are in `apps/__EAVFW__.AppHost/testusers.json`.
<!--#endif -->

## When it does not work

- Classes of entities are missing: run `dotnet eavfw generate` and build again.
- The app waits in the dashboard: read the log of the first resource above it that is not finished.
- A port is in use: change it in `Properties/launchSettings.json` in both projects in `apps`. README.md lists the lines a second app needs.
