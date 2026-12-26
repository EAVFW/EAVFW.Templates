# __EAVFW__

An app on [EAVFW](https://github.com/EAVFW/EAVFW). The data model is in `src/__EAVFW__.Models/manifest.json`. The tables, the API and the portal come from it.

You need .NET __DOTNET__SDK__VERSION__ or newer, Node.js 20 and Docker.

## Start

```bash
npm run gm
dotnet run --project apps/__EAVFW__.AppHost --launch-profile http
```

`npm run gm` makes `src/__EAVFW__.Models/obj/manifest.g.json`, which is not in git. Run it after a clone and after a change in `manifest.json`. After a clone, run `dotnet tool restore` first.

The AppHost installs the npm packages, builds the portal, and starts the database, a mail server for tests and the app. The first start takes several minutes, and makes `package-lock.json`: commit it. The terminal shows a link to the dashboard, where every part has its state and its log.

<!--#if (hasSecurityModel) -->
Sign in at http://localhost:5100 with `__userEmail__`. There is no password: you get a link in a mail. Read the mail at `mail-server` in the dashboard.
<!--#else -->
This app is made without `EAVFW.Extensions.SecurityModel`, so it has no users and no sign-in. It builds and starts, but refuses every page and every call to the API until you add a way to sign in. The AppHost does not make the tables either: see [On a server](#on-a-server).

The model has one entity, `Customer`, because the portal needs at least one with a `sitemap`. Change it to your own.
<!--#endif -->

The ports are in `Properties/launchSettings.json` of the two projects in `apps`. To run a second app at the same time, give it ports of its own in the profile `http`:

| Project | Line | Port |
| --- | --- | --- |
| `apps/__EAVFW__.__MainApp__` | `applicationUrl` | 5100, the app |
| `apps/__EAVFW__.AppHost` | `applicationUrl` | 15100, the dashboard |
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
| `tests/__EAVFW__.AppHost.Tests` | A test that starts the app and signs in |

[AGENTS.md](AGENTS.md) says more about the manifest, and is written for coding agents too.

## Change the model

While you alone have a database, change `manifest.json`, run `npm run gm`, delete the database and start again.

When a version is in use, keep it before you change the model:

```bash
npm run gm
git commit -am "Version 1.0.0 of the model"
dotnet tool run eavfw-manifest manifest new-migration src/__EAVFW__.Models
```

The command keeps the version in `src/__EAVFW__.Models/manifests` and raises the number in `manifest.json`. Then change `manifest.json`, run `npm run gm` and start the app. Commit the files in `manifests`, and keep nothing else in that folder.

<!--#if (!hasSecurityModel) -->
The AppHost does not change the tables of this app. Run the commands below.
<!--#elseif (isSqlServer) -->
The AppHost makes the tables in an empty database. To bring a database with tables up to date, run the commands below.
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

The first time, also add the first administrator:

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
  -v DBName=__databaseName__ DBSchema=__databaseSchema__ UserGuid=__userGuid__ \
     SystemAdminSecurityGroupId=1b714972-8d0a-4feb-b166-08d93c6ae328 \
     UserName="__userName__" UserEmail=__userEmail__ UserPrincipalName=__userPrincipalName__
```
<!--#endif -->

The app reads its connection string from `ConnectionStrings:ApplicationDb`, and the sender of its mails from `SENDGRID_REPLY_ADDRESS`. Mails go through SendGrid with the API key in `Smtp:Password`.
