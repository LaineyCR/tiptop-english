import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, Eye, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { assignBonus, listBonusRecipients, regenerateDay } from "@/lib/coach.functions";
import { daysSchema } from "@/lib/mission-schema";
import { toTheme } from "@/lib/themes";
import { DayPlayer } from "@/components/DayPlayer";
import type { Day } from "@/lib/mission";

export const Route = createFileRoute("/_authenticated/coach-theme/$id")({
  head: () => ({ meta: [{ title: "Relire la mission — Coach TipTop English" }, { name: "description", content: "Relire, corriger et publier une mission." }, { property: "og:title", content: "Relire la mission — TipTop English" }, { property: "og:description", content: "Relire, corriger et publier une mission." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Editor,
});

const KIND_FR: Record<string, string> = { bridge: "1 · Pont en français", vocab: "2 · Briques du jour", listen: "3 · Écoute", choice: "3 · Quiz", build: "3 · Construis la phrase", speak: "3 · À toi de parler" };

function Editor() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const nav = useNavigate();
  const { data: row } = useQuery({ queryKey: ["coach-theme", id], queryFn: async () => (await supabase.from("themes").select("*").eq("id", id).maybeSingle()).data });
  const recipients=useQuery({queryKey:["bonus-recipients"],queryFn:()=>listBonusRecipients()});
  const assign=useServerFn(assignBonus);
  const assignment=useMutation({mutationFn:assign,onSuccess:async()=>{await qc.invalidateQueries({queryKey:["coach-theme",id]});await qc.invalidateQueries({queryKey:["coach-themes"]});},onError:()=>setMsg("Association impossible : vérifie le code et l’historique de l’élève.")});
  const [days, setDays] = useState<Day[]>([]);
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [open, setOpen] = useState<{ day: number; mode: "edit" | "preview" } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => { if (row) { setDays(row.days as Day[]); setTitle(row.title_fr || row.title); setPitch(row.pitch_fr); setDirty(false); } }, [row]);
  if (!row) return <main className="p-10 text-muted-foreground">Chargement…</main>;

  const updateDay = (i: number, d: Day) => { setDays(days.map((x, j) => (j === i ? d : x))); setDirty(true); };
  const student = row.plan_name
    ? recipients.data?.find((r) => r.id === row.assigned_to)?.name ?? "l’élève choisi"
    : null;

  const save = async (status?: "draft" | "published") => {
    if(status==="published" && row.plan_name && !row.assigned_to){setMsg("Choisis le destinataire avant de publier ce bonus.");return false;}
    if (status && student) {
      const warning = status === "published"
        ? `Publier ce bonus ? ${student} sera la seule personne à le voir, après avoir saisi son code secret.`
        : `Retirer ce bonus ? ${student} ne le verra plus.`;
      if (!confirm(warning)) return false;
    }
    const parsed = daysSchema.safeParse(days);
    if (!parsed.success) { setMsg(`Il reste une erreur à corriger : ${parsed.error.issues[0]?.path.join(" › ")} — ${parsed.error.issues[0]?.message}`); return false; }
    const { error } = await supabase.from("themes").update({ days: parsed.data as never, title_fr: title, title, pitch_fr: pitch, updated_at: new Date().toISOString(), ...(status ? { status } : {}) }).eq("id", id);
    if (error) { setMsg("Enregistrement impossible."); return false; }
    setMsg(status === "published"
      ? student ? `Bonus publié : ${student} peut maintenant le voir avec son code secret.` : "Publiée ! Les élèves la voient maintenant."
      : status === "draft"
        ? student ? `Bonus retiré : ${student} ne le voit plus.` : "Retirée : les élèves ne la voient plus."
        : "Enregistré ✓");
    setDirty(false);
    await qc.invalidateQueries({ queryKey: ["coach-theme", id] });
    await qc.invalidateQueries({ queryKey: ["themes"] });
    return true;
  };

  const remove = async () => {
    if (!confirm("Supprimer définitivement cette mission ?")) return;
    await supabase.from("themes").delete().eq("id", id);
    await qc.invalidateQueries({ queryKey: ["coach-themes"] });
    nav({ to: "/coach" });
  };

  const theme = toTheme({ ...row, title_fr: title, pitch_fr: pitch, days });

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pb-24 pt-6">
      <Link to="/coach" className="inline-flex items-center gap-1 text-sm"><ArrowLeft className="size-4" /> Bibliothèque</Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold">{row.grade} · Trimestre {row.term}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${row.status === "published" ? "bg-success text-primary-foreground" : "bg-muted"}`}>{row.status === "published" ? "Publiée" : "Brouillon"}</span>
        {row.source_names.length > 0 && <span className="text-xs text-muted-foreground">Fiches : {row.source_names.join(", ")}</span>}
      </div>
      <section className="mt-4 rounded-2xl border-2 border-border p-4">
        {row.plan_name && <h2 className="font-display text-xl">{row.plan_name}</h2>}
        <label className="block text-sm font-bold">Pour
          <select aria-label="Destinataire de la mission" disabled={row.status!=="draft"||assignment.isPending} value={row.assigned_to??""} onChange={e=>assignment.mutate({data:{id,historyId:e.target.value||null}})} className="mt-2 block w-full rounded-xl border-2 border-border bg-card p-3">
            <option value="">{row.plan_name?"Destinataire à choisir · brouillon privé":"Toute la classe"}</option>
            {recipients.data?.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
        {row.plan_name && <p className="mt-2 text-xs text-muted-foreground">Brouillon personnel. À relire avant toute publication. La remarque sur « set » reste à confirmer avec la coach.</p>}
      </section>
      <input value={title} onChange={(e) => { setTitle(e.target.value); setDirty(true); }} className="mt-3 w-full bg-transparent font-display text-4xl outline-none" />
      <textarea value={pitch} onChange={(e) => { setPitch(e.target.value); setDirty(true); }} placeholder="Petite phrase d'accroche pour l'élève (optionnel)" rows={2} className="mt-2 w-full rounded-xl border-2 border-border bg-card p-3 text-sm" />

      <ol className="mt-6 space-y-3">
        {days.map((d, i) => (
          <li key={d.day} className="rounded-2xl border-2 border-border bg-card">
            <div className="flex items-center gap-3 p-4">
              <span className="text-3xl">{d.emoji}</span>
              <div className="flex-1"><p className="text-xs font-bold uppercase text-muted-foreground">Jour {d.day}</p><p className="font-bold">{d.titleFr}</p><p className="text-sm italic text-muted-foreground">{d.title}</p></div>
              <IconBtn label="Aperçu" on={open?.day === d.day && open.mode === "preview"} onClick={() => setOpen(open?.day === d.day && open.mode === "preview" ? null : { day: d.day, mode: "preview" })}><Eye className="size-4" /></IconBtn>
              <IconBtn label="Modifier" on={open?.day === d.day && open.mode === "edit"} onClick={() => setOpen(open?.day === d.day && open.mode === "edit" ? null : { day: d.day, mode: "edit" })}><Pencil className="size-4" /></IconBtn>
            </div>
            {open?.day === d.day && open.mode === "preview" && <div className="border-t border-border bg-background"><DayPlayer key={JSON.stringify(d)} theme={theme} day={d} preview /></div>}
            {open?.day === d.day && open.mode === "edit" && <DayEditor day={d} themeTitle={title} grade={row.grade} onChange={(nd) => updateDay(i, nd)} />}
          </li>
        ))}
      </ol>

      {msg && <p className="mt-4 rounded-xl bg-muted p-3 text-sm">{msg}</p>}
      <div className="sticky bottom-0 mt-6 flex flex-wrap gap-2 bg-background py-3">
        <button onClick={() => save()} disabled={!dirty} className="rounded-2xl border-2 border-primary px-4 py-3 font-bold disabled:opacity-40">Enregistrer</button>
        {row.status === "draft"
          ? <button onClick={() => save("published")} className="flex-1 rounded-2xl bg-primary px-4 py-3 font-bold text-primary-foreground">{student ? "Publier ce bonus" : "Publier pour les élèves"}</button>
          : <button onClick={() => save("draft")} className="flex-1 rounded-2xl bg-muted px-4 py-3 font-bold">{student ? "Retirer ce bonus (brouillon)" : "Retirer (repasser en brouillon)"}</button>}
        <button onClick={remove} aria-label="Supprimer" className="rounded-2xl border-2 border-border px-4 py-3 text-destructive"><Trash2 className="size-4" /></button>
      </div>
    </main>
  );
}

function IconBtn({ label, on, onClick, children }: { label: string; on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button aria-label={label} title={label} onClick={onClick} className={`rounded-full border-2 p-2 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{children}</button>;
}

function DayEditor({ day, themeTitle, grade, onChange }: { day: Day; themeTitle: string; grade: string; onChange: (d: Day) => void }) {
  const redo = useServerFn(regenerateDay);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setBusy(true); setErr(null);
    try { const r = await redo({ data: { title: themeTitle, grade, day, note: note || undefined, files: [] } }); if ("error" in r) setErr(r.error); else onChange(r.day as Day); }
    catch { setErr("Une erreur est survenue."); }
    setBusy(false);
  };
  return (
    <div className="space-y-4 border-t border-border p-4">
      <div className="rounded-xl bg-muted p-3">
        <p className="text-sm font-bold">Relancer l'IA sur ce jour</p>
        <div className="mt-2 flex gap-2">
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Ex. plus de questions sur « there are »" className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm" />
          <button onClick={run} disabled={busy} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><RefreshCw className={`size-4 ${busy ? "animate-spin" : ""}`} />{busy ? "…" : "Refaire"}</button>
        </div>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      </div>
      <Field label="Emoji" value={day.emoji} onChange={(v) => onChange({ ...day, emoji: v })} />
      <Field label="Titre (français)" value={day.titleFr} onChange={(v) => onChange({ ...day, titleFr: v })} />
      <Field label="Titre (anglais)" value={day.title} onChange={(v) => onChange({ ...day, title: v })} />
      <Field label="Objectif" value={day.goalFr} onChange={(v) => onChange({ ...day, goalFr: v })} />
      {day.activities.map((a, i) => (
        <div key={i} className="rounded-xl border-2 border-border p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-primary">{KIND_FR[a.kind]}</p>
            <button onClick={() => onChange({ ...day, activities: day.activities.filter((_, j) => j !== i) })} className="text-xs text-destructive underline">Supprimer l'activité</button>
          </div>
          <Obj value={a as unknown as Record<string, unknown>} onChange={(v) => onChange({ ...day, activities: day.activities.map((x, j) => (j === i ? (v as unknown as typeof x) : x)) })} />
        </div>
      ))}
    </div>
  );
}

const LABELS: Record<string, string> = { title: "Titre", frIntro: "Consigne (français)", fr: "Français", en: "Anglais", emoji: "Emoji", tip: "Astuce", prompt: "Question", promptFr: "Question (fr)", options: "Choix", answer: "Bonne réponse", why: "Explication", words: "Mots mélangés", model: "Modèle", label: "Étiquette", text: "Texte", rule: "Règle", chunks: "Briques", phrases: "Phrases", questions: "Questions", items: "Phrases à construire", prompts: "Consignes orales" };

function Obj({ value, onChange }: { value: Record<string, unknown>; onChange: (v: Record<string, unknown>) => void }) {
  return (
    <div className="mt-2 space-y-2">
      {Object.entries(value).filter(([k]) => k !== "kind").map(([k, v]) => (
        <Val key={k} label={LABELS[k] ?? k} value={v} onChange={(nv) => onChange({ ...value, [k]: nv })} />
      ))}
    </div>
  );
}

function Val({ label, value, onChange }: { label: string; value: unknown; onChange: (v: unknown) => void }) {
  if (typeof value === "string") return <Field label={label} value={value} onChange={onChange} />;
  if (typeof value === "number") return <label className="block text-xs font-bold text-muted-foreground">{label} (n° du choix, à partir de 0)<input type="number" min={0} max={3} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 block w-20 rounded-lg border border-border bg-card px-2 py-1 text-sm text-foreground" /></label>;
  if (Array.isArray(value)) return (
    <div>
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <div className="mt-1 space-y-2 border-l-2 border-border pl-3">
        {value.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1">{typeof item === "object" && item ? <Obj value={item as Record<string, unknown>} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} /> : <Val label={`${i + 1}`} value={item} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} />}</div>
            <button aria-label="Retirer" onClick={() => onChange(value.filter((_, j) => j !== i))} className="mt-5 text-xs text-destructive">✕</button>
          </div>
        ))}
        {value.length > 0 && <button onClick={() => onChange([...value, structuredClone(value[value.length - 1])])} className="text-xs underline">+ Ajouter</button>}
      </div>
    </div>
  );
  return null;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <label className="block text-xs font-bold text-muted-foreground">{label}<input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block w-full rounded-lg border border-border bg-card px-3 py-2 text-sm font-normal text-foreground" /></label>;
}
