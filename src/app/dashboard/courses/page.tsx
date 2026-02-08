import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getDashboardCoursesData } from "@/lib/services/learning";

function formatPrice(priceCents: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(priceCents / 100);
}

export default async function DashboardCoursesPage() {
  const auth = await getOptionalAuthContext();
  const data = await getDashboardCoursesData(auth);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_52%,_var(--brand-surface-muted)_100%)] px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge className="mb-3 rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
              Cursussen
            </Badge>
            <h1 className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
              Mijn trainingen en catalogus
            </h1>
            <p className="text-sm text-[var(--brand-blue-soft)]">
              Open je actieve trainingen of bekijk andere beschikbare modules.
            </p>
          </div>
          <Button asChild variant="outline" className="bg-white">
            <Link href="/dashboard">Terug naar dashboard</Link>
          </Button>
        </div>

        <section className="space-y-4">
          <h2 className="font-[var(--font-space-grotesk)] text-xl font-semibold text-[var(--brand-blue)]">
            Mijn actieve trainingen
          </h2>
          {data.enrolled.length === 0 ? (
            <Card className="border-[var(--brand-border)] bg-white">
              <CardContent className="pt-6 text-sm text-[var(--brand-blue-muted)]">
                Je hebt nog geen actieve trainingen. Gebruik een toegangscode of rond een aankoop af.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.enrolled.map((course) => (
                <Card key={course.id} className="border-[var(--brand-border)] bg-white">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between gap-3 text-[var(--brand-blue)]">
                      <span>{course.title}</span>
                      <BookOpen className="size-5 shrink-0 text-[var(--brand-orange)]" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm text-[var(--brand-blue-muted)]">
                    <p>{course.description ?? "Geen beschrijving beschikbaar."}</p>
                    <Button
                      asChild
                      className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
                    >
                      <Link href={`/dashboard/courses/${course.id}`}>
                        Open training
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-[var(--font-space-grotesk)] text-xl font-semibold text-[var(--brand-blue)]">
            Catalogus
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {data.catalog.map((course) => (
              <Card key={course.id} className="border-[var(--brand-border)] bg-white">
                <CardHeader>
                  <CardTitle className="text-[var(--brand-blue)]">{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-[var(--brand-blue-muted)]">
                  <p>{course.description ?? "Geen beschrijving beschikbaar."}</p>
                  <p className="font-medium text-[var(--brand-blue)]">{formatPrice(course.priceCents)}</p>
                  {course.isEnrolled ? (
                    <Button
                      asChild
                      className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
                    >
                      <Link href={`/dashboard/courses/${course.id}`}>Verder leren</Link>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="bg-[var(--brand-orange)] text-white hover:bg-[var(--brand-orange-hover)]"
                    >
                      <Link href={`/dashboard/courses/${course.id}`}>Bekijk training</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
