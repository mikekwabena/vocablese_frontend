import { DictionaryProvider } from "@/app/providers/dictionary-provider";
import { DictionaryShell } from "@/components/dictionary/dictionary-shell";
import { Header } from "../(marketing)/Header";

export default function DictionaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {" "}
      <Header />
      <DictionaryProvider>
        <DictionaryShell>{children}</DictionaryShell>
      </DictionaryProvider>{" "}
    </>
  );
}
