import { readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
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

/** Read the local background catalogue when the Dev controls load. */
async function listBackgroundFiles(): Promise<string[]> {
  "use server";

  if (process.env.NODE_ENV !== "development") return [];
  const root = join(process.cwd(), "public", "images", "backgrounds");
  const entries = await readdir(root, { withFileTypes: true, recursive: true });
  return entries
    .filter(
      (entry) =>
        entry.isFile() && /\.(?:png|jpe?g|webp|avif|gif)$/i.test(entry.name),
    )
    .map((entry) =>
      relative(root, join(entry.parentPath, entry.name)).split(sep).join("/"),
    )
    .sort((left, right) => left.localeCompare(right));
}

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
            <MasterUserProvider listBackgroundFiles={listBackgroundFiles}>
              {children}
            </MasterUserProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
