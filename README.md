# EAVFW.Templates

Templates for `dotnet new` that make an app on [EAVFW](https://github.com/EAVFW/EAVFW): a data model, an API, a portal and an Aspire AppHost.

| Template | What it makes |
| --- | --- |
| `eavfw` | A complete new app |
| `eavfw-nextjs` | The portal of an app. `eavfw` runs it for you |
| `eavfw-ado` | A pipeline for Azure DevOps |

## Make an app

You need the .NET 10 SDK, Node.js 20, git and Docker, on Linux, macOS or Windows.

```bash
dotnet new install EAVFW.Templates

mkdir my-crm && cd my-crm
dotnet new eavfw --namespace Crm --appName Portal --databaseName crm --dataSource sqlite --allow-scripts yes

dotnet run --project apps/Crm.AppHost --launch-profile http
```

`--dataSource` is `sqlite`, `postgresql` or `sqlserver`, which is the default. `dotnet new eavfw -h` lists all options. The `README.md` in the new app says how to go on.

## Work on the templates

```bash
dotnet new install ./templates/EAVFW ./templates/EAVFW.NextJS --force
```

Run it again after a change. Make an app in an empty folder outside this repository to try it. `dotnet pack -o packages` makes the package.

[CLAUDE.md](CLAUDE.md) describes how the templates work.
