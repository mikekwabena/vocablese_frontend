import Image from "next/image";
import Link from "next/link";

export const SubFooter = () => {
  return (
    // <footer className="h-20 w-full   bg-[#5347a3] px-4">
    <footer className="h-20 w-full   bg-[#200162] px-4">
      <div className="mx-auto flex h-full max-w-screen-lg items-center justify-between gap-6">
        <Link href="/" aria-label="Vocablese home" className="shrink-0">
          <Image
            src="/images/logo/v2/monochrome-white-cockatoo-logo.png"
            width={150}
            height={40}
            alt="Vocablese"
            className="h-auto w-[150px]"
          />
        </Link>

        <div className="flex items-center gap-6">
          <nav
            aria-label="Footer navigation"
            className="hidden items-center gap-6 text-sm font-bold text-[#DCD8FC] md:flex"
          >
            <Link href="/about" className="hover:underline">
              Our purpose
            </Link>
            <Link href="/contact" className="hover:underline">
              Contact
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
          </nav>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-slate-200 md:block"
          />

          <p className="text-right text-xs font-medium text-white">
            © Vocablese. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
