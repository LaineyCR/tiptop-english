import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/connexion" });
    const { data: isCoach } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "coach" });
    return { isCoach: !!isCoach };
  },
  component: () => {
    const { isCoach } = Route.useRouteContext();
    if (!isCoach) return <main className="mx-auto max-w-md p-10 text-center"><p className="text-lg">Cet espace est réservé à la coach.</p><button className="mt-4 underline" onClick={() => supabase.auth.signOut().then(() => location.assign("/"))}>Se déconnecter</button></main>;
    return <Outlet />;
  },
});
