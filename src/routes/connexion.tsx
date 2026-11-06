import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Espace coach — TipTop Go" },
      { name: "description", content: "Connexion à l'espace coach de TipTop Go." },
      { property: "og:title", content: "Espace coach — TipTop Go" },
      { property: "og:description", content: "Connexion à l'espace coach de TipTop Go." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const [coachExists, setCoachExists] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.rpc("coach_exists").then(({ data }) => setCoachExists(!!data));
    supabase.auth.getUser().then(({ data }) => { if (data.user) nav({ to: "/coach" }); });
  }, [nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    if (mode === "forgot") {
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      // Same message whether or not the address exists (don't reveal accounts).
      setMsg("Si un compte existe avec cette adresse, un lien pour choisir un nouveau mot de passe vient d'être envoyé. Il est valable 1 heure.");
    } else if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("E-mail ou mot de passe incorrect."); else nav({ to: "/coach" });
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/connexion` } });
      if (error) setMsg(error.message);
      else if (data.session) nav({ to: "/coach" });
      else setMsg("Compte créé ! Clique sur le lien reçu par e-mail pour le confirmer, puis connecte-toi.");
    }
    setBusy(false);
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pt-12">
      <Link to="/" className="font-display text-2xl">TipTop<span className="text-accent">Go!</span></Link>
      <h1 className="mt-8 font-display text-4xl">Espace coach</h1>
      <p className="mt-2 text-muted-foreground">{mode === "in" ? "Connecte-toi pour gérer tes missions." : mode === "up" ? "Crée ton compte coach (une seule fois)." : "Indique ton e-mail : tu recevras un lien pour choisir un nouveau mot de passe."}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 outline-none focus:border-primary" />
        {mode !== "forgot" && <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe (8 caractères min.)" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 outline-none focus:border-primary" />}
        {msg && <p className="rounded-xl bg-muted p-3 text-sm">{msg}</p>}
        <button disabled={busy} className="w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">{mode === "in" ? "Se connecter" : mode === "up" ? "Créer mon compte coach" : "Recevoir le lien"}</button>
      </form>
      {mode === "in" && (
        <button onClick={() => { setMode("forgot"); setMsg(null); }} className="mt-4 w-full text-sm underline">Mot de passe oublié ?</button>
      )}
      {mode === "forgot" && (
        <button onClick={() => { setMode("in"); setMsg(null); }} className="mt-4 w-full text-sm underline">Retour à la connexion</button>
      )}
      {coachExists === false && mode !== "forgot" && (
        <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 w-full text-sm underline">
          {mode === "in" ? "Première fois ? Crée ton compte coach" : "J'ai déjà un compte"}
        </button>
      )}
    </main>
  );
}
