export interface Refusal {
  title: string;
  help: string;
}

const UNKNOWN: Refusal = {
  title: 'You could not be signed in',
  help: 'Try again. If it keeps happening, ask an administrator of this app.',
};

/** By `error_subcode`, and by `error` when there is no such code. */
const REFUSALS: Record<string, Refusal> = {
  user_not_found: {
    title: 'There is no user with this address',
    help: 'Check the address for typing errors, or ask an administrator of this app to add you.',
  },
  user_validation_failed: {
    title: 'Your account does not have access to this app',
    help: 'Use another account, or ask an administrator of this app to add you.',
  },
  user_access_group_missing: {
    title: 'Your account does not have access to this app',
    help: 'Ask an administrator to add you to the group that may use it.',
  },
  access_denied: {
    title: 'You were not given access',
    help: 'Try again and accept, use another account, or ask an administrator of this app.',
  },
  cancelled: {
    title: 'You did not finish signing in',
    help: 'Try again when you are ready.',
  },
  not_assigned: {
    title: 'Your account does not have access to this app',
    help: 'Ask the people who look after accounts where you work to give you access.',
  },
  tenant_not_allowed: {
    title: 'Your organization does not have access to this app',
    help: 'Use another account, or ask an administrator of this app.',
  },
  sign_in_expired: {
    title: 'The sign-in took too long',
    help: 'Try again, and use the same browser all the way.',
  },
  sign_in_not_found: {
    title: 'This link does not work any more',
    help: 'Ask for a new one below.',
  },
  not_configured: {
    title: 'Sign-in is not set up yet',
    help: 'An administrator of this app must finish the settings on the server.',
  },
  microsoft_unavailable: {
    title: 'Microsoft did not answer',
    help: 'Try again in a few minutes.',
  },
};

/**
 * Why the server did not let the user in, or null. The words are our own: anyone can write a link to this page with a
 * text of their own in `error_message`.
 */
export function readRefusal(search: string): Refusal | null {
  const values = new URLSearchParams(search);
  const error = values.get('error');
  if (!error) return null;
  const code = [values.get('error_subcode'), error].find((name) => name && Object.hasOwn(REFUSALS, name));
  return code ? REFUSALS[code] : UNKNOWN;
}
