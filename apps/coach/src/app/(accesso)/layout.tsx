import { LogoMP } from "@/components/brand/logo";
import Link from "next/link";

export default function LayoutAccesso({ children }: LayoutProps<"/">) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <LogoMP larghezza={64} className="text-abete" />
          <span className="eyebrow">Metodo, cura, costanza</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
