import { useMemo } from 'react';
import { useEav, usePageContent } from '@eavfw/core';

/** A page of your own, as a place to begin. No address leads here yet: README.md in this folder shows how to add one. */
export function ExamplePage() {
  const { kit, user } = useEav();
  usePageContent(
    useMemo(
      () => ({
        entityName: null,
        recordId: null,
        viewName: null,
        title: 'My page',
        commands: [],
        header: <kit.PageHeader title="My page" subtitle={null} isTitleHidden={false} />,
        messages: null,
        contentFillsHeight: false,
        isBusy: false,
        unsaved: null,
      }),
      [kit],
    ),
  );
  return (
    <kit.Section title={null} toolbar={null} fillsHeight={false}>
      <p>Hello {user?.name}.</p>
    </kit.Section>
  );
}
