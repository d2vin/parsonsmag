import { type AppType } from "next/app";
import { ThemeProvider } from "next-themes";

import { usePreventSwipeNavigation } from "~/hooks/usePreventSwipeNavigation";

import "~/styles/globals.css";

// The site doesn't use sign-in or the tRPC API yet, so their providers
// (SessionProvider, api.withTRPC) are left out: SessionProvider alone made an
// extra /api/auth/session request on every page load. Wrap the app in them
// again if those features get used.
const MyApp: AppType = ({ Component, pageProps }) => {
  usePreventSwipeNavigation();

  return (
    <ThemeProvider
      enableSystem={false}
      attribute="class"
      disableTransitionOnChange
    >
      <Component {...pageProps} />
    </ThemeProvider>
  );
};

export default MyApp;
