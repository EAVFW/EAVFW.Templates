import { useCommand, useMessages } from '@eavfw/core';
import type { RegisteredCommandProps } from '@eavfw/core';

/** A button that copies the address of the page. */
export function CopyLinkCommand({ name }: RegisteredCommandProps) {
  const { show } = useMessages();
  useCommand({
    key: name,
    label: 'Copy link',
    onRun: async () => {
      await navigator.clipboard.writeText(window.location.href);
      show({ key: name, intent: 'success', title: 'The link is copied', timeout: 4000 });
    },
  });
  return null;
}
