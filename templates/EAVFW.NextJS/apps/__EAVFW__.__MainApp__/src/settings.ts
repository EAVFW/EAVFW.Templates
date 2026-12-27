export type SignInMethod = 'microsoft' | 'mail';

/** The key under `apps` in the manifest. */
export const appName = 'DefaultApp';

/** What the app is called before anyone has signed in. */
export const appTitle = '__EAVFW__ __MainApp__';

/** The language of the names in the manifest: 1033 is English, 1030 is Danish. */
export const locale = '1033';

/** What the sign-in page offers, in this order. The server must know each of them, see `Startup.cs`. */
export const signInMethods: SignInMethod[] = ['__signIn__'];
