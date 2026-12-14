// Monogramma MP della nuova identità: identico su tutte le linee, cambia solo il fondo.
export function LogoMP({ larghezza = 44, className }: { larghezza?: number; className?: string }) {
  return (
    <svg width={larghezza} height={Math.round((larghezza * 282) / 439)} viewBox="0 0 439 282" role="img" aria-label="MP" className={className}>
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M0 0H31L150.9 164.5L199 98V208L150.6 276.7L74 170V282H0ZM214 0H339A99.5 99.5 0 0 1 339 199H288V282H214ZM288 69H337.5A30.5 30.5 0 0 1 337.5 130H288Z"
      />
    </svg>
  );
}

// La linea d'orizzonte azzurra che il brand mette sotto titoli e foto.
export function Orizzonte({ className = "w-16" }: { className?: string }) {
  return <span aria-hidden className={`mt-2 block h-0.5 bg-larice ${className}`} />;
}
