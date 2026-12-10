import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, FolderHeart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectionForm } from "@/components/collection-form";
import { CoverImage } from "@/components/group-cover";
import { useCollection } from "@/lib/collection";
import { PendingMural } from "@/components/pending-mural";
import { MonthlySpending } from "@/components/monthly-spending";
import { monthlyLimitsOptions } from "@/lib/monthly-limits";

export const Route = createFileRoute("/_authenticated/app")({
  loader: ({ context }) => context.queryClient.ensureQueryData(monthlyLimitsOptions(context.user.id)),
  head: () => ({
    meta: [
      { title: "Gastos e binders — sasa collector" },
      {
        name: "description",
        content: "Seu limite mensal, histórico de gastos e pendências da coleção em um só lugar.",
      },
      { property: "og:title", content: "Gastos e binders — sasa collector" },
      {
        property: "og:description",
        content: "Seu limite mensal, histórico de gastos e pendências da coleção em um só lugar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const query = useCollection(user.id);
  const [adding, setAdding] = useState(false);
  const data = query.data;
  const items = data?.items ?? [];
  const groupsWithItems = (data?.groups ?? []).filter((group) =>
    items.some((item) => item.group_id === group.id),
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-8 sm:pt-12">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Sua coleção · suas contas
            </p>
            <h1 className="font-display text-3xl font-semibold text-primary sm:text-4xl">
              sasa collector
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              all you need is love, dream$ and $kz
            </p>
          </div>
          <Button onClick={() => setAdding(true)}><Plus /> Novo item</Button>
        </header>

        <MonthlySpending userId={user.id} items={items} loading={query.isLoading} failed={query.isError} />

        <section className="pt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Meus grupos</h2>
            <Button asChild variant="link" size="sm"><Link to="/colecao">Ver coleção <ArrowRight /></Link></Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {groupsWithItems.map((g) => (
              <Link key={g.id} to="/grupo/$slug" params={{ slug: g.slug }} className="overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-primary">
                {g.cover_url ? <CoverImage path={g.cover_url} className="h-24 w-full" /> : <div className="flex h-24 items-center justify-center bg-secondary"><FolderHeart className="size-7 text-primary" /></div>}
                <span className="block truncate p-2.5 text-sm font-semibold">{g.name}</span>
              </Link>
            ))}
          </div>
        </section>
        <PendingMural userId={user.id} items={items} groups={data?.groups ?? []} eras={data?.eras ?? []} loading={query.isLoading} failed={query.isError} />
      </main>

      {adding && (
        <CollectionForm
          userId={user.id}
          groups={data?.groups ?? []}
          eras={data?.eras ?? []}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}
