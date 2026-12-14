import Link from "next/link";
import { Suspense } from "react";
import { FormAccesso } from "./form";

export const metadata = { title: "Accedi" };

export default function Accedi() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">Bentornato</h1>
      <p className="mb-6 mt-1 text-roccia">Accedi al tuo spazio di allenamento.</p>
      <Suspense>
        <FormAccesso />
      </Suspense>
      <p className="mt-8 text-center text-sm text-roccia">
        Sei un coach e non hai un account?{" "}
        <Link href="/registrati" className="font-medium text-abete underline">
          Registrati
        </Link>
      </p>
    </>
  );
}
