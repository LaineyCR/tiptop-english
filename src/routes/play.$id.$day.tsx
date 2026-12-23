import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { themeQuery } from "@/lib/themes";
import { useStudent } from "@/lib/progress";
import { DayPlayer } from "@/components/DayPlayer";

export const Route = createFileRoute("/play/$id/$day")({
  head: ({ params }) => ({
    meta: [
      { title: `Jour ${params.day} — TipTop English` },
      { name: "description", content: "Une séance de révision d'anglais de 5 à 7 minutes." },
      { property: "og:title", content: `Jour ${params.day} — TipTop English` },
      { property: "og:description", content: "Une séance de révision d'anglais de 5 à 7 minutes." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { id, day } = Route.useParams();
  const {student}=useStudent();
  const { data: theme, isLoading } = useQuery({...themeQuery(id,student?.token),enabled:student!==undefined});
  if (isLoading) return <main className="min-h-screen" />;
  const d = theme?.days.find((x) => String(x.day) === day);
  if (!theme || !d) return <main className="mx-auto max-w-md p-8 text-center"><p>Jour introuvable.</p><Link to="/" className="underline">Retour</Link></main>;
  return <DayPlayer theme={theme} day={d} />;
}

