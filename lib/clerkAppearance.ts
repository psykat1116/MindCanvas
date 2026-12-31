import type { ClerkProviderProps } from "@clerk/react";

/** Maps Clerk's UI onto the app's design tokens, so it follows light/dark. */
export const clerkAppearance: ClerkProviderProps["appearance"] = {
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorPrimaryForeground: "hsl(var(--primary-foreground))",
    colorBackground: "hsl(var(--popover))",
    colorForeground: "hsl(var(--foreground))",
    colorMuted: "hsl(var(--muted))",
    colorMutedForeground: "hsl(var(--muted-foreground))",
    colorNeutral: "hsl(var(--foreground))",
    colorInput: "hsl(var(--background))",
    colorInputForeground: "hsl(var(--foreground))",
    colorBorder: "hsl(var(--foreground))",
    colorRing: "hsl(var(--ring))",
    colorDanger: "hsl(var(--destructive))",
    fontFamily: "inherit",
    borderRadius: "0.5rem",
  },
  elements: {
    // Square profile pictures, matching the sidebar
    avatarBox: { borderRadius: "calc(var(--radius) - 2px)" },
    userButtonTrigger: { borderRadius: "calc(var(--radius) - 2px)" },
  },
};

/** Sign-in and sign-up sit directly on the page rather than in a card. */
export const authPageAppearance: ClerkProviderProps["appearance"] = {
  elements: {
    rootBox: { width: "100%" },
    cardBox: {
      width: "100%",
      maxWidth: "100%",
      boxShadow: "none",
      border: "none",
      borderRadius: 0,
      background: "transparent",
      overflow: "visible",
    },
    card: {
      padding: 0,
      gap: "1.75rem",
      boxShadow: "none",
      border: "none",
      borderRadius: 0,
      background: "transparent",
    },
    header: { textAlign: "left", alignItems: "flex-start" },
    headerTitle: {
      fontSize: "1.75rem",
      lineHeight: 1.2,
      fontWeight: 500,
      letterSpacing: "-0.03em",
    },
    headerSubtitle: { fontSize: "0.9375rem" },
    logoBox: { display: "none" },
    socialButtonsBlockButton: { minHeight: "2.75rem" },
    socialButtonsIconButton: { minHeight: "2.75rem" },
    formFieldInput: { minHeight: "2.75rem", fontSize: "1rem" },
    formButtonPrimary: {
      minHeight: "2.75rem",
      fontSize: "0.9375rem",
      boxShadow: "none",
      "&::after": { display: "none" },
    },
    footer: { background: "transparent", marginTop: "1.5rem" },
    footerAction: { justifyContent: "flex-start", padding: 0, margin: 0 },
  },
};
