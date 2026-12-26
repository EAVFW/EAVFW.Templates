---
name: add-entity
description: Add an entity (a table with its form, list and API) to the app, or an attribute to an entity. Use when somebody asks for a new kind of record, a new field or a relation between records.
---

# Add an entity

An entity is a change in `src/__EAVFW__.Models/manifest.json`. The table, the C# class, the API, the list and the form are made from it.

1. Stop the app: `aspire stop`.

2. Keep the version the database has now. Do this before each change of the model, unless the app was never started.

   ```bash
   npm run gm
   dotnet tool run eavfw-manifest manifest new-migration src/__EAVFW__.Models
   ```

   It writes the version to `manifests` and raises `version` in `manifest.json`. Without it the database keeps its old tables, because a version runs once.

3. Add the entity under `entities`:

   ```json
   "Project": {
     "pluralName": "Projects",
     "sitemap": { "app": "DefaultApp", "area": "Sales", "group": "Work" },
     "attributes": {
<!--#if (hasSecurityModel) -->
       "[merge()]": "[variables('audit')]",
<!--#endif -->
       "Name": { "isPrimaryField": true, "type": { "type": "string", "maxLength": 100 } },
       "Start Date": { "type": "DateTime" }
     }
   }
   ```

<!--#if (hasSecurityModel) -->
   - `"[merge()]": "[variables('audit')]"` adds the owner, and who made and changed the record and when. Each entity needs it.
<!--#endif -->
   - One attribute has `isPrimaryField`: the name of the record in lists and lookups.
   - `sitemap` puts it in the navigation. `area` and `group` may be new.
   - A relation is an attribute with `"type": { "type": "lookup", "referenceType": "Project" }`.

   `AGENTS.md` says more about the manifest.

4. Make the complete manifest, and look for errors in its output: `npm run gm`.
<!--#if (hasSecurityModel) -->

5. Start, and check that the entity is in the list on the left:

   ```bash
   aspire start
   aspire wait __databaseName__-portal --status up --timeout 600
   ```
<!--#else -->

5. This app has no security model, so the AppHost does not make the tables. Run the commands below "On a server" in `README.md`, and then `aspire start`.
<!--#endif -->

Commit `manifest.json` and the new file in `manifests` together. Never change a file in `manifests`.
