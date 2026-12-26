# __EAVFW__

An EAVFW app. The data model is in `src/__EAVFW__.Models/manifest.json`, and the tables, the C# classes, the API and the portal are made from it. Most changes are a change in that file and no code.

## Commands

| To | Run, from the root |
| --- | --- |
| make the complete manifest | `npm run gm` |
| build | `dotnet build` |
| start, in the background | `aspire start` |
| wait until the app runs | `aspire wait __databaseName__-portal --status up --timeout 600` |
| see what runs, and where | `aspire describe` |
| read a log | `aspire logs __databaseName__-portal --tail 50` |
| stop | `aspire stop` |
| test, with a browser | `aspire stop`, then `dotnet test tests/__EAVFW__.AppHost.Tests` |

Run `npm run gm` before the first build and after each change in the manifest. After a clone, run `dotnet tool restore` before it. Without the complete manifest the first build stops with "Please build again".

The app is at http://localhost:5100 and the dashboard at http://localhost:15100. Docker must be running. The first start takes several minutes. `aspire start` is the only way to start: do not start the app or `next dev` by themselves.

## Skills

Read the file before you do the task:

<!--#if (hasSecurityModel) -->
- `.claude/skills/add-test-users/SKILL.md`: people you can sign in as on this machine.
<!--#endif -->
- `.claude/skills/add-entity/SKILL.md`: a new kind of record, field or relation.
- `.claude/skills/look-at-the-app/SKILL.md`: does it run, and what does it log.
<!--#if (!hasSecurityModel) -->

This app is made without `EAVFW.Extensions.SecurityModel`: it has no users, no sign-in and no tables until you add them. README.md says more.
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

- `src/__EAVFW__.Models/obj/manifest.g.json`, by `npm run gm`. Read it to see the complete model, with the names the API uses.
- `src/__EAVFW__.Models/Generated`, the C# classes of the entities, by the build.
- `apps/__EAVFW__.__MainApp__/.next` and `wwwroot`, the built portal.
- `src/__EAVFW__.Models/manifests`, earlier versions of the model. Commit them, never change them, and put nothing else there.

`Startup.g.cs` comes from the template. Put your own code in `Startup.cs`.

## The manifest

```json
"entities": {
  "Customer": {
    "pluralName": "Customers",
    "sitemap": { "app": "DefaultApp", "area": "Sales", "group": "Customers" },
    "attributes": {
<!--#if (hasSecurityModel) -->
      "[merge()]": "[variables('audit')]",
<!--#endif -->
      "Name": { "isPrimaryField": true, "type": { "type": "string", "maxLength": 100 } }
    }
  },
  "Order": {
    "pluralName": "Orders",
    "sitemap": { "app": "DefaultApp", "area": "Sales", "group": "Customers" },
    "attributes": {
<!--#if (hasSecurityModel) -->
      "[merge()]": "[variables('audit')]",
<!--#endif -->
      "Number": { "isPrimaryField": true, "type": { "type": "string", "maxLength": 20 } },
      "Customer": {
        "type": {
          "type": "lookup",
          "referenceType": "Customer",
          "cascade": { "delete": "restrict" }
        }
      }
    }
  }
}
```

- The name of an attribute is its key. The key gives the column and the name in the API. A new key is a new, empty column.
- Give each entity one attribute with `isPrimaryField`. It is the name of the record in lists and lookups.
<!--#if (hasSecurityModel) -->
- `"[merge()]": "[variables('audit')]"` adds the owner, and who made and changed the record and when. Each entity needs it.
<!--#endif -->
- An entity without `sitemap` is not in the navigation. `app` is a key in `apps`.
- `lookup` points at one record. `referenceType` is the key of the entity. The column is the key with `Id` at the end.
- To list the orders on the form of the customer, put `forms` in the `type` of the lookup, with the key of the form, `tab`, `column` and `section`.
- `polylookup` points at a record of one of several entities.
- `cascade` has `delete` and `update`, with `noaction`, `restrict`, `cascade`, `setnull` or `setdefault`.
<!--#if (hasSecurityModel) -->
- `Identity`, `SystemUser`, `SecurityGroup` and `SecurityRole` come from the extensions. Do not define them again. The complete manifest has them.
<!--#endif -->

## Change the tables

The framework compares versions of the manifest, so there are no migrations to write. A version runs once in a database. If a new column does not come, the version is the same as before.

So keep the version before you change it:

1. `npm run gm`.
2. `dotnet tool run eavfw-manifest manifest new-migration src/__EAVFW__.Models`.
3. Change `manifest.json`, run `npm run gm` and `aspire start`.

README.md has the commands for a database on a server.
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

- Classes of entities are missing: run `npm run gm` and build again.
- The app waits in the dashboard: read the log of the first resource above it that is not finished.
- A port is in use: change it in `Properties/launchSettings.json` in both projects in `apps`. README.md lists the lines a second app needs.
