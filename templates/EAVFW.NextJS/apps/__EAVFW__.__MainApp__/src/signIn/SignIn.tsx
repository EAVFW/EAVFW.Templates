import { useState } from 'react';

import logo from '../logo.svg';
import { kit, Look } from '../look';
import { appTitle, signInMethods } from '../settings';
import { MailForm, MailSent } from './MailForm';
import { MicrosoftButton } from './MicrosoftButton';
import { readRefusal } from './refusal';
import { takeReturnUrl } from './returnUrl';
import styles from './signIn.module.css';

/** The server also sends this page as its answer when it has mailed a link. */
const isAnswerToMail = () => window.location.pathname.startsWith('/.auth/login/passwordless');

/** Only drawn in the browser, because it reads the address. */
export function SignIn() {
  const [returnUrl] = useState(() => takeReturnUrl(window.location, window.sessionStorage));
  const [refusal, setRefusal] = useState(() => readRefusal(window.location.search));
  return (
    <Look>
      <main className={styles.page}>
        <div className={styles.box}>
          <img className={styles.logo} src={logo.src} alt="" />
          <h1 className={styles.title}>Sign in to {appTitle}</h1>
          {refusal && (
            <kit.Message intent="error" title={refusal.title} close={null}>
              {refusal.help}
            </kit.Message>
          )}
          {isAnswerToMail() ? (
            <MailSent />
          ) : (
            <div className={styles.methods}>
              {signInMethods.map((method) =>
                method === 'microsoft' ? (
                  <div key={method} className={styles.methods}>
                    <MicrosoftButton returnUrl={returnUrl} />
                    <p className={styles.hint}>Use your work or school account.</p>
                  </div>
                ) : (
                  <MailForm key={method} returnUrl={returnUrl} onRefusal={setRefusal} />
                ),
              )}
            </div>
          )}
        </div>
      </main>
    </Look>
  );
}
