import { useState } from "react";

export function Logo({ size = "text-3xl", beta = true }: { size?: string; beta?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex items-center gap-2">
      <span className={`font-display ${size}`}>TipTop <span className="text-accent">English</span></span>
      {beta && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="À propos de la version bêta"
            aria-expanded={open}
            className="animate-pulse rounded-full border-2 border-beta bg-beta px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-beta-foreground shadow-sm"
          >
            Bêta ✨
          </button>
          {open && (
            <div role="dialog" aria-label="Version avant-première" className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border-2 border-border bg-card p-4 text-left shadow-lg">
              <p className="font-display text-lg">🌱 Version avant-première</p>
              <p className="mt-1 text-sm">
                TipTop English grandit jour après jour. Actuellement, le programme couvre les notions de <strong>5ème · Trimestre 1</strong>. La suite arrive bientôt pas à pas ! Merci de faire partie des premiers élèves à tester l'aventure.
              </p>
              <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full rounded-xl bg-primary py-2 text-sm font-bold text-primary-foreground">
                J'ai compris !
              </button>
            </div>
          )}
        </>
      )}
    </span>
  );
}
