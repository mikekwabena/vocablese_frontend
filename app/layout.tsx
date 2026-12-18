import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import "./app.scss";
import { ThemeProvider } from "@/app/providers/theme-provider";
import { MasterUserProvider } from "@/app/providers/master-user-provider";
import { CLERK_CUSTOM_APPEARANCE } from "./constants/styling-constants";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

const font = Nunito({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vocablese",
  description: "Vocablese - Language Learning Platform",
};

const customLocalization = {
  formButtonPrimary: "LETS GO!",

  signIn: {
    start: {
      title: "Welcome Back!", // Your custom text here
      subtitle: "", // Your custom text here
    },
  },

  // Add more keys as needed
};

const customAppearance = CLERK_CUSTOM_APPEARANCE;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // <html lang="en" className={`${font.className} h-full antialiased`}>
    //   <body className="min-h-full flex flex-col">
    //     <ClerkProvider>{children}</ClerkProvider>
    //   </body>
    // </html>
    <ClerkProvider
      localization={customLocalization}
      afterSignOutUrl="/"
      appearance={{
        elements: customAppearance.elements,
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={`${font.className} text-[#200162]`}>
          {/* <Toaster /> */}
          {/* <ExitModal /> */}
          {/* <HeartsModal /> */}
          {/* <PracticeModal /> */}
          <ThemeProvider>
            <MasterUserProvider>{children}</MasterUserProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
