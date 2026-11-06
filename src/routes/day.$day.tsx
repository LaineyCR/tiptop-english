import { createFileRoute, redirect } from "@tanstack/react-router";

// Old Week 1 links keep working.
export const Route = createFileRoute("/day/$day")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/play/$id/$day", params: { id: "survie", day: params.day } }); },
});
