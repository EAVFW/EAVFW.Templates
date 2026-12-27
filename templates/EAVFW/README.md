# __EAVFW__

An app on [EAVFW](https://github.com/EAVFW/EAVFW). The data model is in `src/__EAVFW__.Models/manifest.json`. The tables, the API and the portal come from it.

You need:

- .NET SDK __DOTNET__SDK__VERSION__ or newer
- Node.js 20
- Docker, running
- the [Aspire CLI](https://aspire.dev/get-started/install-cli/), version 17: `dotnet tool install -g Aspire.Cli`

## Start

```bash
aspire start
```

It starts the database, a mail server for tests and the app, and gives you a link to the dashboard. Everything is there: the state, the log and the address of each part. `aspire stop` stops it.

The first start installs the npm packages and builds the portal. That takes several minutes, and the dashboard shows how far it is. It also makes `package-lock.json`: commit it.

After a clone, run `dotnet tool restore` and `dotnet eavfw generate` first. The second one checks the manifest and makes `src/__EAVFW__.Models/obj/manifest.g.json`, which is not in git.

<!--#if (hasSecurityModel) -->
## Sign in

Press **Open the app** in the dashboard, or go to http://localhost:5100.

<!--#if (isMicrosoft) -->
Press **Sign in with Microsoft** and pick `__userEmail__`. You need no account and no password: the AppHost runs a Microsoft tenant on your machine, with the test users in it. Nothing is sent to Microsoft.
<!--#else -->
Write `__userEmail__` and press **Send me a link**. There is no password: the link comes in a mail. Read it with **Read mail here** in the dashboard.
<!--#endif -->

The test users are in `apps/__EAVFW__.AppHost/testusers.json`:

| Sign in as | Role |
| --- | --- |
| `__userEmail__` | System Administrator |
| `alex@example.test` | System Administrator |
| `sam@example.test` | None, to see what the app looks like without permissions |

To add one, ask your coding agent, for example "add a test user Kim from sales", or edit the file. Then run `aspire stop` and `aspire start`.
<!--#else -->
This app is made without `EAVFW.Extensions.SecurityModel`, so it has no users and no sign-in. It builds and starts, but refuses every page and every call to the API until you add a way to sign in. The AppHost does not make the tables either: see [On a server](#on-a-server).

The model has one entity, `Customer`, because the portal needs at least one with a `sitemap`. Change it to your own.
<!--#endif -->

## Ports

The ports are in `Properties/launchSettings.json` of the two projects in `apps`. To run a second app at the same time, give it ports of its own in the profile `http`:

| Project | Line | Port |
| --- | --- | --- |
| `apps/__EAVFW__.__MainApp__` | `applicationUrl` | 5100, the app |
| `apps/__EAVFW__.AppHost` | `applicationUrl` | 15100, the dashboard |
<!--#if (isMicrosoft) -->
| `apps/__EAVFW__.AppHost` | `options.HostPort` in `AppHost.cs` | 15101, the test users |
<!--#endif -->
| `apps/__EAVFW__.AppHost` | `DOTNET_DASHBOARD_OTLP_ENDPOINT_URL` | 19147 |
| `apps/__EAVFW__.AppHost` | `DOTNET_DASHBOARD_OTLP_HTTP_ENDPOINT_URL` | 19148 |
| `apps/__EAVFW__.AppHost` | `ASPIRE_RESOURCE_SERVICE_ENDPOINT_URL` | 20037 |

## What is where

| Folder | What it is |
| --- | --- |
| `src/__EAVFW__.Models` | The data model: `manifest.json` |
| `src/__EAVFW__.BusinessLogic` | Your C# code that runs when records are saved |
| `src/__EAVFW__.Common` | Mail and constants |
| `apps/__EAVFW__.__MainApp__` | The app: the API in `Startup.cs`, the portal in `src` |
| `apps/__EAVFW__.AppHost` | Starts everything on your machine |
| `tests/__EAVFW__.AppHost.Tests` | A test that starts the app, signs in and saves a record |
| `.claude/skills/eavfw`, `.agents/skills/eavfw` | How to work on the app, for a coding agent. `dotnet eavfw skill` writes it |

[AGENTS.md](AGENTS.md) is what a coding agent reads first. With `.mcp.json` an agent can read the state and the logs of the running app.

## Check

```bash
npm run lint
```

It checks the manifest and the code of the portal. `dotnet build` checks the C# code. Its warnings from EAVFW begin with `EAVFW`.

## Test

```bash
aspire stop
dotnet test tests/__EAVFW__.AppHost.Tests
```

The test uses the ports and the database of the app, so stop the app first. Its pictures are in `screenshots`.

## Change the model

Ask your coding agent, for example "add customers, with a phone number", or do it yourself:

1. If the tables will change, run `dotnet eavfw new-version`. A database runs each version of the model once. The command keeps the version you have in `src/__EAVFW__.Models/manifests` and begins the next.
2. Change `src/__EAVFW__.Models/manifest.json`.
3. Run `dotnet eavfw generate`. It checks the manifest, makes the complete one and says what changes in the tables. If it finds an error it stops: correct it and run it again.
4. Run `aspire stop` and `aspire start`.

Commit the files in `manifests`, and keep nothing else in that folder.

<!--#if (!hasSecurityModel) -->
The AppHost does not change the tables of this app. Run the commands below.
<!--#else -->
The AppHost brings the database up to date when it starts.
<!--#endif -->

## On a server

Run this before the new version of the app starts. `eavfw-gen-migrations` writes the scripts in `obj/dbinit`.

<!--#if (isSqlServer) -->
```bash
npm run eavfw-gen-migrations
dotnet tool run eavfw-manifest sql apply -S <server> -d __databaseName__ \
  -i obj/dbinit/init.sql -v DBName=__databaseName__ DBSchema=__databaseSchema__
```
<!--#elseif (isPostgreSql) -->
```bash
npm run eavfw-gen-migrations
dotnet tool run eavfw-manifest sql apply --data-source PostgreSql \
  --connection-string "<connection string>" --project src/__EAVFW__.Models
```
<!--#else -->
```bash
npm run eavfw-gen-migrations
dotnet tool run eavfw-manifest sql apply --data-source Sqlite \
  --connection-string "Data Source=<file>" --project src/__EAVFW__.Models
```
<!--#endif -->
<!--#if (hasSecurityModel) -->

The first time, also add the first administrator: a real person, with the mail address they sign in with, and an id you make for them with `uuidgen` or `New-Guid`. The developer and the test users belong on your own machine.

```bash
<!--#if (isSqlServer) -->
dotnet tool run eavfw-manifest sql apply -S <server> -d __databaseName__ \
<!--#elseif (isPostgreSql) -->
dotnet tool run eavfw-manifest sql apply --data-source PostgreSql \
  --connection-string "<connection string>" --project src/__EAVFW__.Models \
<!--#else -->
dotnet tool run eavfw-manifest sql apply --data-source Sqlite \
  --connection-string "Data Source=<file>" --project src/__EAVFW__.Models \
<!--#endif -->
  -i obj/dbinit/init-systemadmin.sql \
  -v DBName=__databaseName__ DBSchema=__databaseSchema__ UserGuid="<a new id>" \
     SystemAdminSecurityGroupId=1b714972-8d0a-4feb-b166-08d93c6ae328 \
     UserName="<name>" UserEmail="<mail address>" UserPrincipalName=__userPrincipalName__
```
<!--#endif -->

The app reads its connection string from `ConnectionStrings:ApplicationDb`, and the sender of its mails from `SENDGRID_REPLY_ADDRESS`. Mails go through SendGrid with the API key in `Smtp:Password`.
<!--#if (isMicrosoft) -->

### Sign in with Microsoft

On a server people sign in with their own Microsoft account. In the [Microsoft Entra admin center](https://entra.microsoft.com), make an app registration with a client secret and this redirect address, of the platform **Web**:

```
https://<your address>/.auth/login/MicrosoftEntraId/callback
```

Give the app these settings, as environment variables:

| Name | Value |
| --- | --- |
| `EAVEasyAuth__MicrosoftEntraId__TenantId` | Directory (tenant) ID |
| `EAVEasyAuth__MicrosoftEntraId__ClientId` | Application (client) ID |
| `EAVEasyAuth__MicrosoftEntraId__ClientSecret` | The client secret |

The app does not start without them. The address of a person in Entra must be the address of a user in the app, so add the users first. The tenant and the test users on your machine are not part of what you put on a server.
<!--#endif -->
