# CLAUDE.md — eavfw-templates

This file provides guidance to Claude Code when working with the EAVFW template system.

## Overview

This repo contains `dotnet new` templates for scaffolding new EAVFW (Entity-Attribute-Value Framework) projects. It is a submodule of the main EAVFW repo at `external/eavfw-templates/`.

The templates generate a complete solution structure including .NET backend, Next.js frontend, models, business logic, database scripts, and npm tooling.

## Template Installation

```bash
# Install from local source (from this repo root)
dotnet new install ./templates/EAVFW/
dotnet new install ./templates/EAVFW.NextJS/

# Uninstall (to reinstall after changes)
dotnet new uninstall ./templates/EAVFW/
dotnet new uninstall ./templates/EAVFW.NextJS/

# Rebuild cache after template changes
dotnet new --debug:rebuildcache
```

## Templates

### 1. `eavfw` (Main Template)

**Short name:** `eavfw`
**Identity:** `EAVFW`
**Config:** `templates/EAVFW/.template.config/template.json`

Scaffolds the complete solution structure: C# projects, manifest, models, business logic, npm scripts, database tooling.

#### Parameters

| Parameter | Replaces | Default | Required | Description |
|-----------|----------|---------|----------|-------------|
| `--namespace` | `__EAVFW__` | `EAVFW` | Yes | Namespace for solution/projects. Also used for file renames. |
| `--appName` | `__MainApp__` | `MainApp` | Yes | App name (e.g., "Portal"). Creates `{namespace}.{appName}` |
| `--databaseName` | `__databaseName__` | `databaseName` | Yes | Database name for scripts and connection strings |
| `--schemaName` | `__databaseSchema__` | `dbo` | No | Database schema name |
| `--dataSource` | (conditional) | `sqlserver` | No | The database: `sqlserver`, `postgresql` or `sqlite` |
| `--signIn` | `__signIn__` in the portal | `microsoft` | No | `microsoft`, or `mail` for a link in a mail |
| `--ui` | `__ui__` | `shadcn` | No | The components of the portal: `shadcn` or `fluent` |
| `--yourUserEmail` | `__userEmail__` | `dev@example.test` | No | Email of the first administrator, who is also the first test user |
| `--yourUserName` | `__userName__` | `Dev Example` | No | Name of the first administrator |
| `--yourUserPrincipalName` | `__userPrincipalName__` | `dev` | No | Admin UPN, used in the command in the README that sets up a database on a server |
| `--sendgrid_api_token` | `__sendgrid_api_token__` | (none) | No | SendGrid API key for email. Goes to the user secrets, never to a commit |
| `--dotnetSDK` | `__DOTNET__SDK__VERSION__` | `10.0.100` | No | .NET SDK version |
| `--targetFramework` | `__TARGET_FRAMEWORK__` | `net10.0` | No | Target framework |
| `--withSecurityModel` | (conditional) | `true` | No | Install EAVFW.Extensions.SecurityModel |
| `--withDocuments` | (conditional) | `true` | No | Install EAVFW.Extensions.Documents. Needs the security model |
| `--withConfiguration` | (conditional) | `true` | No | Install EAVFW.Extensions.Configuration. Needs the security model |
| `--withManifestGeneration` | (conditional) | `true` | No | Run `dotnet eavfw generate`, so the first build works |
| `--skipExtensions` | (conditional) | `false` | No | Install none of the extensions |
| `--skipRestoreNoCache` | (conditional) | `false` | No | Skip `dotnet tool restore`, and the skill for coding agents. Use it with `--skipExtensions` |
| `--skipRestore` | (conditional) | `false` | No | Skip NuGet restore |
| `--skipPortal` | (conditional) | `false` | No | Skip UI portal setup |
| `--skipGitCommit` | (conditional) | `false` | No | Skip git init + commit |

#### Auto-generated Symbols

- `usersecretsid` — Random GUID for `UserSecretsId`
- `HttpsPortReplacer` — Random port 44300-44399 (or user-specified)
- `userGuid` — Random GUID for initial admin user
- `tenantGuid`, `clientGuid` — The tenant and the app registration in the Microsoft tenant on the machine of the developer

#### Generated Solution Structure

```
{namespace}.sln
├── src/
│   ├── {namespace}.Models/           — EF Core models + manifest.json
│   ├── {namespace}.BusinessLogic/    — Plugin configuration
│   ├── {namespace}.Common/           — Shared services + constants
│   └── {namespace}.ServiceDefaults/  — Aspire shared service defaults (OpenTelemetry, health checks)
├── apps/
│   ├── {namespace}.{appName}/        — ASP.NET Core app (Startup.cs, Startup.g.cs)
│   │   └── Properties/launchSettings.json
│   └── {namespace}.AppHost/          — .NET Aspire AppHost (orchestrator)
│       ├── AppHost.cs               — Aspire setup: database, MailPit, EAV model, Microsoft tenant
│       ├── Dashboard.cs             — Names, order and links in the dashboard
│       ├── testusers.json           — The people to sign in as
│       └── {namespace}.AppHost.csproj
├── tests/
│   └── {namespace}.AppHost.Tests/    — E2E Playwright integration tests
├── scripts/
│   ├── setup.js                      — Portal, manifest and commits, run by the template
│   └── {namespace}.HelperScripts/    — Project for scripts of your own
├── .claude/skills/, .agents/skills/  — The skill eavfw. `dotnet eavfw skill` writes it, so it is not in this repository
├── AGENTS.md, CLAUDE.md              — For coding agents. CLAUDE.md only points at AGENTS.md
├── aspire.config.json                — Lets `aspire start` find the AppHost from the root
├── .mcp.json                         — The MCP server of the Aspire CLI
├── package.json                      — npm workspace root + build scripts
├── global.json                       — .NET SDK version pin
└── .config/dotnet-tools.json         — The tools eavfw and eavfw-manifest, always in the same version
```

#### Aspire Integration

The template includes a .NET Aspire AppHost that orchestrates the full development environment:

- **The database** chosen with `--dataSource`, with persistent data. The app and the AppHost only take the driver of that database
- **SQL Server** with persistent data volume, DbGate web UI, and BACPAC restore support
- **MailPit** for local SMTP email testing
- **A Microsoft tenant** with `--signIn microsoft`: `AddMicrosoftTenant` runs an emulator of Microsoft Entra on port 15101, and gives the portal its settings. Only when the AppHost runs, never when it publishes
- **Test users** from `testusers.json`, in the database and in the tenant
- **EAV Model** setup with database publishing and initial admin user seeding
- **OpenTelemetry** observability via ServiceDefaults

The AppHost references `EAVFramework.Extensions.Aspire.Hosting` — via NuGet when `UseEAVFromNuget=true` (default) or via local ProjectReference when developing against a local EAVFramework clone.

The AppHost and its test are always `net10.0`, because Aspire 17 needs it. `aspire start` is the only way the texts tell people to start.

On a server the portal takes `EAVEasyAuth:MicrosoftEntraId` from its own configuration. `MicrosoftSignInSettings.cs` stops the app at the start when a setting is missing.

**Aspire type naming:** Aspire generates `Projects.{name}` types from project references, replacing dots with underscores. In templates, `__EAVFW_____MainApp__` (5 underscores) produces `{namespace}_{appName}` after placeholder replacement (2 closing `__EAVFW__` + 1 literal `_` + 2 opening `__MainApp__`).

#### Post-Actions (in order)

1. With `--sendgrid_api_token`: `scripts/set-mail-password.js` puts the key in the user secrets, and `scripts/cleanup-secrets.js` deletes both scripts. Before the first commit, because the script contains the key
2. `scripts/setup.js start`: `git init` and the first commit
3. `dotnet tool restore --no-cache`
4. Install EAVFW extensions (SecurityModel, Documents, Configuration)
5. `dotnet restore` on solution, after the extensions so that the lock files are right
6. `scripts/setup.js finish`: the `eavfw-nextjs` template, `dotnet tool restore`, `dotnet eavfw generate`, `dotnet eavfw skill`, and the second commit

Post-actions run on Linux, macOS and Windows. They start a program without a shell, so use `git`, `node` and `dotnet` there, and call `npm` from a Node script. Placeholders are replaced in files and not in the arguments of a post-action: put a command that needs one in a script.

Conditions on the extensions use `hasSecurityModel`, `hasDocuments` and `hasConfiguration`. They are computed from the options, since documents and configuration need the security model.

### 2. `eavfw-nextjs` (NextJS Frontend Template)

**Short name:** `eavfw-nextjs`
**Identity:** `EAVFW-NextJS`
**Config:** `templates/EAVFW.NextJS/.template.config/template.json`

Adds the Next.js frontend layer to an existing scaffolded project.

#### Parameters

| Parameter | Replaces | Default | Required |
|-----------|----------|---------|----------|
| `--namespace` | `__EAVFW__` | `EAVFW` | Yes |
| `--appName` | `__MainApp__` | `MainApp` | Yes |
| `--ui` | (conditional) | `shadcn` | No |
| `--signIn` | `__signIn__` | `microsoft` | No |
| `--skipGitCommit` | (conditional) | `false` | No |
| `--skipCertGen` | (conditional) | `false` | No |

`eavfw` runs it with the same `--ui` and `--signIn`, through the script `eavfw-nextjs` in the `package.json` of the app.

#### Generated Files

```
apps/{namespace}.{appName}/
├── src/
│   ├── pages/          — The addresses: start page, sign-in, entities, dashboards
│   ├── Portal.tsx      — The portal, from @eavfw/core and the manifest
│   ├── look.tsx        — The components: @eavfw/ui-shadcn or @eavfw/ui-fluent
│   ├── settings.ts     — Name, language and ways to sign in
│   ├── signIn/         — The sign-in page
│   ├── extensions/     — Examples of a control, a command and a page of the app
│   └── logo.svg
├── next.config.js      — A static export, served by the ASP.NET Core app
├── package.json        — Next.js app package
└── tsconfig.json       — TypeScript config
```

### 3. `eavfw-ado` (Azure DevOps Template)

**Short name:** `eavfw-ado`
**Config:** `templates/EAVFW.AureDevOps/.template.config/template.json`

Adds Azure DevOps CI/CD pipeline configuration.

### 4. EAVFW.Blazor

Blazor integration template (in `templates/EAVFW.Blazor/`).

## Template Mechanics

### Placeholder Replacement

The `dotnet new` engine replaces these placeholders in all files:

- `__EAVFW__` → `--namespace` value (also renames files/directories)
- `__MainApp__` → `--appName` value (also renames files/directories)
- `__databaseName__` → `--databaseName` value
- `__databaseSchema__` → `--schemaName` value
- `__UserSecretsId__` → auto-generated GUID
- `__userEmail__` → `--yourUserEmail` value
- `__userName__` → `--yourUserName` value
- `__userPrincipalName__` → `--yourUserPrincipalName` value
- `__userGuid__` → auto-generated GUID
- `__tenantGuid__`, `__clientGuid__` → auto-generated GUIDs
- `__ui__`, `__signIn__` → `--ui`, `--signIn`
- `__sendgrid_api_token__` → `--sendgrid_api_token` value
- `__DOTNET__SDK__VERSION__` → `--dotnetSDK` value
- `__TARGET_FRAMEWORK__` → `--targetFramework` value

### Conditional Sections

C# files use `#if` preprocessor directives:
```csharp
#if (hasSecurityModel)
using EAVFW.Extensions.SecurityModel;
#endif
```

JSON files use `//#if`, and Markdown files `<!--#if (…) -->`. `isMicrosoft` is computed: Microsoft sign-in needs the security model.

## Linters

A new app must have no findings, with every option:

- `dotnet eavfw lint` for the manifest. `src/__EAVFW__.Models/manifest.schema.json` gives help in an editor. Make it again with `dotnet eavfw-manifest lint --write-schema <file>` when the tools get a new version
- `npm run lint` for the manifest and the portal, with `@eavfw/eslint-plugin`
- The rules `EAVFW001` and up for C#. They come with `EAVFramework.SourceGenerator`, and reach the other projects through the Models project

`.github/workflows/testeavfw.yml` checks this for each pull request.

## NuGet Package

Published as `EAVFW.Templates` on NuGet. The `eavfw.csproj` in the root is the package project.

## Typical Usage

```bash
# Full scaffold
dotnet new eavfw --namespace Acme --appName Portal --databaseName acme \
  --dataSource sqlite --allow-scripts yes

# Start it. This installs the npm packages and builds the portal too
aspire start
```
