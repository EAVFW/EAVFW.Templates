# EAVFW.Templates

Templates for `dotnet new` that make an app on [EAVFW](https://github.com/EAVFW/EAVFW): a data model, an API, a portal and an Aspire AppHost.

| Template | What it makes |
| --- | --- |
| `eavfw` | A complete new app |
| `eavfw-nextjs` | The portal of an app. `eavfw` runs it for you |
| `eavfw-ado` | A pipeline for Azure DevOps |

## Make an app

You need the .NET 10 SDK, Node.js 20, git, Docker and the [Aspire CLI](https://aspire.dev/get-started/install-cli/), on Linux, macOS or Windows.

```bash
dotnet tool install -g Aspire.Cli
dotnet new install EAVFW.Templates

mkdir my-crm && cd my-crm
dotnet new eavfw --namespace Crm --appName Portal --databaseName crm --dataSource sqlite --allow-scripts yes

aspire start
```

`aspire start` gives you a link to the dashboard. **Open the app** there, press **Sign in with Microsoft** and pick a test user. It runs on your machine, so you need no Microsoft account. `aspire stop` stops everything.

`--allow-scripts yes` lets the template install its extensions and commit to Git. Without it, `dotnet new` asks before each step.

| Option | Values |
| --- | --- |
| `--dataSource` | `sqlserver` (default), `postgresql`, `sqlite` |
| `--signIn` | `microsoft` (default), `mail` for a link in a mail |
| `--ui` | `shadcn` (default), `fluent` |
| `--yourUserName`, `--yourUserEmail` | The first administrator. `Dev Example` and `dev@example.test`, if you do not say |

`dotnet new eavfw -h` lists all options. The `README.md` in the new app says how to go on.

## Work on the templates

```bash
dotnet new install ./templates/EAVFW ./templates/EAVFW.NextJS --force
```

Run it again after a change. Make an app in an empty folder outside this repository to try it. `dotnet pack -o packages` makes the package.

[CLAUDE.md](CLAUDE.md) describes how the templates work.
