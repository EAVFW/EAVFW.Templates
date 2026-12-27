import styles from './signIn.module.css';

/**
 * Drawn as Microsoft asks for, so do not change the logo or the words:
 * https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps
 */
export function MicrosoftButton({ returnUrl }: { returnUrl: string }) {
  return (
    <a
      className={styles.microsoft}
      href={`/.auth/login/MicrosoftEntraId?redirectUri=${encodeURIComponent(returnUrl)}`}
    >
      <svg aria-hidden width="19" height="19" viewBox="0 0 19 19">
        <rect width="9" height="9" fill="#f25022" />
        <rect x="10" width="9" height="9" fill="#7fba00" />
        <rect y="10" width="9" height="9" fill="#00a4ef" />
        <rect x="10" y="10" width="9" height="9" fill="#ffb900" />
      </svg>
      Sign in with Microsoft
    </a>
  );
}
