/** Public entry screens always use the light palette. */
export const LIGHT_ONLY_PUBLIC_PATHS = [
  "/coming-soon",
  "/sign-in",
  "/sign-up",
] as const;

export const STYLING_CLASSES = {
  DEFAULT_BUTTON_STYLES: `text-black font-bold py-3 px-6 md:py-4 md:px-8 border-2 border-b-4 border-gray-400 rounded-lg btn-style flex justify-center items-center`,
  h1: "text-3xl font-black sm:text-4xl",
  h2: ``,
  h3: ``,
  h4: ``,
  gameViewport: "relative mx-auto h-dvh w-full max-w-[70rem] px-2 sm:px-4",
  viewportBackControl:
    "grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-ring",
  /** Main frame for learning content inside the shared feedback grid. */
  learningViewport:
    "relative isolate h-[var(--learning-viewport-height)] w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card",
  sidebarRow:
    "flex h-[52px] w-full shrink-0 items-center justify-start gap-3 border-2 border-transparent px-3 py-0",
  sidebarIcon: "size-[38.5px] shrink-0",
  sidebarFooterIcon: "size-7 shrink-0",
  sidebarLabel: "text-[15px] font-extrabold",
  /** Dark grey surface of the development window, faded by its opacity slider. */
  devWindowSurface:
    "bg-[color:color-mix(in_oklab,#2b2b30_var(--dev-window-opacity,50%),transparent)]",
  /** Neutral dark palette applied to everything inside the development window. */
  devWindowTheme:
    "text-foreground [--accent:#3b3b41] [--border:#45454c] [--card:#2b2b30] [--card-foreground:#f4f4f5] [--foreground:#f4f4f5] [--mode-action:#e4e4e7] [--mode-action-foreground:#1c1c1f] [--mode-border:#4a4a52] [--muted:#3b3b41] [--muted-foreground:#c6c6cf] [--ring:#d4d4d8]",
};

export const CLERK_CUSTOM_APPEARANCE = {
  elements: {
    cardBox: {
      // width: "min(440px, 100%)",
      width: "440px",
      borderRadius: "24px",
      // boxShadow: "0 20px 60px rgba(32, 1, 98, 0.15)",
      boxShadow: "none",
    },

    card: {
      backgroundColor: "#EAE0FF",
      // backgroundColor: "#F9F8FE",
      borderRadius: "24px",
      padding: "32px",
      // border: "1px solid #e9ddff",
      border: "none",
      boxShadow: "none",
    },

    headerTitle: {
      color: "#200162",
      fontSize: "28px",
      fontWeight: 800,
    },

    headerSubtitle: {
      color: "#70658a",
      fontSize: "15px",
    },

    socialButtonsBlockButton: {
      minHeight: "44px",
      // border: "1px solid #ddd0f5",
      borderRadius: "12px",
      background: "#ffffff",
      boxShadow: "none",

      "&:hover": {
        background: "#f5efff",
      },
    },

    formFieldLabel: {
      color: "#200162",
      fontSize: "14px",
      fontWeight: 700,
    },

    formFieldInput: {
      minHeight: "48px",
      borderRadius: "12px",
      border: "1px solid #ddd0f5",
      backgroundColor: "#faf7ff",
      color: "#200162",

      "&:focus": {
        borderColor: "#8250df",
        boxShadow: "0 0 0 3px rgba(130, 80, 223, 0.15)",
      },
    },

    formButtonPrimary: {
      minHeight: "48px",
      borderRadius: "12px",
      background: "#7840d8",
      color: "#ffffff",
      fontSize: "16px",
      fontWeight: 800,
      textTransform: "none",
      boxShadow: "0 4px 0 #5423a6",

      "&:hover": {
        background: "#6930c8",
      },

      "&:active": {
        transform: "translateY(2px)",
        boxShadow: "0 2px 0 #5423a6",
      },
    },

    footer: {
      // background: "#faf7ff",
      background: "#EAE0FF",
      border: "none",
    },

    footerActionLink: {
      color: "#7840d8",
      fontWeight: 700,

      "&:hover": {
        color: "#5423a6",
      },
    },

    formFieldAction: {
      color: "#7840d8",
    },

    // Style Clerk's existing modal close button.
    // modalCloseButton: {
    //   position: "absolute",
    //   top: "20px",
    //   right: "20px",
    //   width: "44px",
    //   height: "44px",
    //   display: "flex",
    //   alignItems: "center",
    //   justifyContent: "center",
    //   borderRadius: "50%",
    //   backgroundColor: "#ffffff",
    //   color: "#200162",
    //   opacity: 1,
    //   zIndex: 20,

    //   "&:hover": {
    //     backgroundColor: "#f5efff",
    //   },
    // },

    // Full screen

    modalBackdrop: {
      padding: "0",
    },
    modalContent: {
      width: "100vw",
      maxWidth: "none",
      height: "100dvh",
      maxHeight: "none",
      margin: "0",
      padding: "24px",
      borderRadius: "0",
      backgroundColor: "#eae0ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflowY: "auto",
      boxSizing: "border-box",
    },
    modalCloseButton: {
      position: "fixed",
      top: "20px",
      right: "20px",
      zIndex: 10,
    },
  },
};

/** Clerk account screen shown inline in Profile, matched to the app theme. */
export const CLERK_ACCOUNT_APPEARANCE = {
  variables: {
    fontFamily: "inherit",
    colorPrimary: "var(--mode-action)",
    colorBackground: "var(--card)",
    colorForeground: "var(--foreground)",
    colorMutedForeground: "var(--muted-foreground)",
    colorNeutral: "var(--foreground)",
    colorInput: "var(--background)",
    colorModalBackdrop: "var(--background)",
  },
  elements: {
    rootBox: {
      width: "100%",
    },
    cardBox: {
      width: "100%",
      maxWidth: "none",
      borderRadius: "16px",
      boxShadow: "none",
    },
    card: {
      backgroundColor: "var(--card)",
      color: "var(--foreground)",
      borderRadius: "16px",
      border: "1px solid var(--mode-border)",
      boxShadow: "none",
    },
    navbar: {
      backgroundColor: "transparent",
    },
    headerTitle: {
      color: "var(--foreground)",
    },
    headerSubtitle: {
      color: "var(--muted-foreground)",
    },
    formFieldLabel: {
      color: "var(--foreground)",
    },
    formFieldInput: {
      minHeight: "48px",
      borderRadius: "12px",
      border: "1px solid var(--mode-border)",
      backgroundColor: "var(--background)",
      color: "var(--foreground)",
    },
    formButtonPrimary: {
      minHeight: "48px",
      borderRadius: "12px",
      background: "var(--mode-action)",
      color: "var(--mode-action-foreground)",
      fontSize: "16px",
      fontWeight: 800,
      textTransform: "none",
      boxShadow: "none",
    },
    footer: {
      background: "transparent",
      border: "none",
    },
    footerActionLink: {
      color: "var(--mode-action)",
      fontWeight: 700,
    },
    formFieldAction: {
      color: "var(--mode-action)",
    },
  },
};
