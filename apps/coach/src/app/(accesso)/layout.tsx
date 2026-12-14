import Image from "next/image";
import Link from "next/link";

export default function LayoutAccesso({ children }: LayoutProps<"/">) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <Image src="/brand/logo-mp-nero.png" alt="MP Coaching" width={64} height={41} className="dark:invert" priority />
          <span className="eyebrow">Metodo, cura, costanza</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
