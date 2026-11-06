import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — TipTop Go" },
      { name: "description", content: "Choisis un nouveau mot de passe pour ton espace coach TipTop Go." },
      { property: "og:title", content: "Nouveau mot de passe — TipTop Go" },
      { property: "og:description", content: "Choisis un nouveau mot de passe pour ton espace coach TipTop Go." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const nav = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    // Give the client a moment to read the link's token.
    const t = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      setReady((r) => r ?? (isRecovery && !!data.session ? true : false));
    }, 1200);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (password !== confirm) { setMsg("Les deux mots de passe ne sont pas identiques."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMsg("Impossible de changer le mot de passe. Le lien a peut-être expiré : redemande-en un."); return; }
    setMsg("Mot de passe changé ! Redirection vers ton espace coach…");
    setTimeout(() => nav({ to: "/coach" }), 1200);
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pt-12">
      <Link to="/" className="font-display text-2xl">TipTop<span className="text-accent">Go!</span></Link>
      <h1 className="mt-8 font-display text-4xl">Nouveau mot de passe</h1>
      {ready === null && <p className="mt-4 text-muted-foreground">Vérification du lien…</p>}
      {ready === false && (
        <div className="mt-4 space-y-4">
          <p className="rounded-xl bg-muted p-3 text-sm">Ce lien n'est pas valide ou a expiré. Redemande un lien depuis la page de connexion.</p>
          <Link to="/connexion" className="block w-full rounded-2xl bg-primary py-3 text-center font-bold text-primary-foreground">Retour à la connexion</Link>
        </div>
      )}
      {ready && (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nouveau mot de passe (8 caractères min.)" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 outline-none focus:border-primary" />
          <input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirme le mot de passe" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 outline-none focus:border-primary" />
          {msg && <p className="rounded-xl bg-muted p-3 text-sm">{msg}</p>}
          <button disabled={busy} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">Enregistrer</button>
        </form>
      )}
    </main>
  );
}
