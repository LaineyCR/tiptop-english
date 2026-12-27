import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, FileText, X } from "lucide-react";
import { generateTheme } from "@/lib/coach.functions";
import { GRADES } from "@/lib/themes";

export const Route = createFileRoute("/_authenticated/coach-import")({
  head: () => ({ meta: [{ title: "Importer des fiches — Coach TipTop English" }, { name: "description", content: "Créer une mission de révision depuis tes fiches de cours." }, { property: "og:title", content: "Importer des fiches — TipTop English" }, { property: "og:description", content: "Créer une mission de révision depuis tes fiches de cours." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ImportPage,
});

type Src = { name: string; kind: "text" | "pdf" | "image"; data: string };

const toDataUrl = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(f); });

async function readFile(f: File): Promise<Src> {
  const n = f.name.toLowerCase();
  if (n.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
    return { name: f.name, kind: "text", data: value };
  }
  if (n.endsWith(".txt") || n.endsWith(".md")) return { name: f.name, kind: "text", data: await f.text() };
  if (n.endsWith(".pdf")) return { name: f.name, kind: "pdf", data: await toDataUrl(f) };
  if (f.type.startsWith("image/")) return { name: f.name, kind: "image", data: await toDataUrl(f) };
  throw new Error(n.endsWith(".doc") ? `« ${f.name} » est un ancien .doc : ouvre-le dans Word et enregistre-le en .docx.` : `Format non pris en charge : ${f.name}`);
}

function ImportPage() {
  const nav = useNavigate();
  const gen = useServerFn(generateTheme);
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState("5ème");
  const [term, setTerm] = useState(1);
  const [files, setFiles] = useState<Src[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const add = async (list: FileList | null) => {
    setErr(null);
    for (const f of Array.from(list ?? [])) {
      if (f.size > 5_000_000) { setErr(`« ${f.name} » est trop lourd (5 Mo max).`); continue; }
      try { const s = await readFile(f); setFiles((x) => [...x, s].slice(0, 8)); } catch (e) { setErr((e as Error).message); }
    }
  };

  const go = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await gen({ data: { title: title.trim(), grade, term, files } });
      if ("error" in r) setErr(r.error); else nav({ to: "/coach-theme/$id", params: { id: r.id } });
    } catch { setErr("Une erreur est survenue. Réessaie."); }
    setBusy(false);
  };

  return (
    <main className="mx-auto min-h-screen max-w-xl px-5 pb-16 pt-6">
      <Link to="/coach" className="inline-flex items-center gap-1 text-sm"><ArrowLeft className="size-4" /> Bibliothèque</Link>
      <h1 className="mt-4 font-display text-4xl">Importer des fiches</h1>
      <p className="mt-2 text-muted-foreground">L'IA prépare une mission de révision de 1 à 5 jours, selon le contenu de tes fiches — sans étirer une courte leçon. Tu pourras tout relire et corriger avant de publier.</p>
      <div className="mt-6 space-y-5">
        <label className="block"><span className="text-sm font-bold">Thème</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Ex. School Life, Food, Hobbies…" className="mt-1 w-full rounded-2xl border-2 border-border bg-card px-4 py-3 outline-none focus:border-primary" /></label>
        <div className="flex gap-4">
          <label className="flex-1"><span className="text-sm font-bold">Classe</span>
            <select value={grade} onChange={(e) => setGrade(e.target.value)} className="mt-1 w-full rounded-2xl border-2 border-border bg-card px-3 py-3">{GRADES.map((g) => <option key={g}>{g}</option>)}</select></label>
          <label className="flex-1"><span className="text-sm font-bold">Trimestre</span>
            <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className="mt-1 w-full rounded-2xl border-2 border-border bg-card px-3 py-3">{[1, 2, 3].map((t) => <option key={t} value={t}>T{t}</option>)}</select></label>
        </div>
        <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-border bg-card p-6 text-center hover:border-primary">
          <span className="font-bold">Choisir des fichiers</span>
          <span className="block text-sm text-muted-foreground">Word (.docx), PDF ou photos — 8 fichiers max.</span>
          <input type="file" multiple accept=".docx,.pdf,.txt,.md,image/*" className="hidden" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
        </label>
        {files.length > 0 && (
          <ul className="space-y-2">{files.map((f, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm"><FileText className="size-4" /><span className="flex-1 truncate">{f.name}</span>
              <button aria-label="Retirer" onClick={() => setFiles(files.filter((_, j) => j !== i))}><X className="size-4" /></button></li>
          ))}</ul>
        )}
        {err && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{err}</p>}
        <button disabled={busy || !title.trim() || !files.length} onClick={go} className="w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground disabled:opacity-40">
          {busy ? "L'IA prépare ta mission… (environ 1 minute)" : "Créer le brouillon"}
        </button>
      </div>
    </main>
  );
}
