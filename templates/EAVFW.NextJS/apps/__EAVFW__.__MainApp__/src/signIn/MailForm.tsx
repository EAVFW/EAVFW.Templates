import { useState } from 'react';
import type { FormEvent } from 'react';

import { kit } from '../look';
import { readRefusal } from './refusal';
import type { Refusal } from './refusal';
import styles from './signIn.module.css';

type State = 'ready' | 'sending' | 'sent';

/** Null when the mail is on its way. The refusal is in the address the server ends at. */
async function sendMail(email: string, returnUrl: string): Promise<Refusal | null> {
  const query = new URLSearchParams({ email, redirectUri: returnUrl });
  try {
    const response = await fetch(`/.auth/login/passwordless?${query}`);
    const refusal = readRefusal(new URL(response.url).search);
    return refusal ?? (response.ok ? null : readRefusal('?error=failed'));
  } catch {
    return { title: 'The server did not answer', help: 'Check your connection, and try again.' };
  }
}

interface MailFormProps {
  returnUrl: string;
  onRefusal: (refusal: Refusal | null) => void;
}

/** Sends a mail with a link. No password. */
export function MailForm({ returnUrl, onRefusal }: MailFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<State>('ready');

  const send = async () => {
    if (state === 'sending') return;
    const address = email.trim();
    if (!/^\S+@\S+$/.test(address)) {
      setError('Write your mail address, such as name@example.com.');
      document.getElementById('email')?.focus();
      return;
    }
    onRefusal(null);
    setState('sending');
    const refusal = await sendMail(address, returnUrl);
    onRefusal(refusal);
    setState(refusal ? 'ready' : 'sent');
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send();
  };

  if (state === 'sent') return <MailSent />;
  return (
    <form className={styles.methods} noValidate onSubmit={onSubmit}>
      <kit.TextField
        id="email"
        label="Email"
        isLabelHidden={false}
        description={null}
        placeholder={null}
        format="email"
        required
        readOnly={state === 'sending'}
        errors={error ? [error] : []}
        value={email}
        onChange={(value) => {
          setEmail(value ?? '');
          setError(null);
        }}
      />
      <kit.Button intent="primary" busy={state === 'sending'} disabled={false} onClick={() => void send()}>
        Send me a link
      </kit.Button>
    </form>
  );
}

export function MailSent() {
  return (
    <kit.Message intent="success" title="Check your mail" close={null}>
      We have sent you a link. Open it on this device to sign in.
    </kit.Message>
  );
}
