# Your own controls, commands and pages

The app draws lists and forms from `manifest.json`. What you add yourself goes in this folder.

## A control for a field

1. Write a component like `CapitalsControl.tsx`.
2. Give it a name under `controls` in `index.ts`.
3. Use the name on the column in a form in `manifest.json`: `"control": "Capitals"`.

## A command in the command bar

1. Write a component like `CopyLinkCommand.tsx`.
2. Give it a name under `commands` in `index.ts`.
3. Use the name in the `ribbon` of a view or a form: `"ribbon": { "copyLink": {} }`.

## A page

1. Write a component like `ExamplePage.tsx`.
2. Add a file in `src/pages`. Its name is the address, so this is `src/pages/my-page.tsx`:

   ```tsx
   export { ExamplePage as default } from '../extensions/ExamplePage';
   ```

3. Link to it with `navigate` from `useNavigation`, or write `/my-page/` in the browser.

Run `dotnet eavfw generate` after a change of the manifest. Dashboards, checks before a save and more are in
[the documentation](https://github.com/EAVFW/EAVFW).
