import Link from "next/link";
import { BookOpen, Compass, KeyRound, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getDashboardCoursesData } from "@/lib/services/learning";

export default async function DashboardPage() {
  const auth = await getOptionalAuthContext();
  const data = await getDashboardCoursesData(auth);

  const firstCourse = data.enrolled[0] ?? data.catalog[0] ?? null;

  const widgets = [
    {
      title: "Actieve trainingen",
      value: String(data.enrolled.length),
      hint: "Trainingen met actieve toegang",
      icon: BookOpen,
    },
    {
      title: "Beschikbare trainingen",
      value: String(data.catalog.length),
      hint: "Gepubliceerde trainingen in catalogus",
      icon: Compass,
    },
    {
      title: "Accountstatus",
      value: auth ? "Ingelogd" : "Gastmodus",
      hint: auth ? "Notities en voortgang actief" : "Login nodig voor opslaan",
      icon: KeyRound,
    },
    {
      title: "Certificaatpad",
      value: "100% + toets",
      hint: "Automatische uitgifte na slagen",
      icon: Trophy,
    },
  ];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_52%,_var(--brand-surface-muted)_100%)] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge className="mb-3 rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
              Cursist dashboard
            </Badge>
            <h1 className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
              Trainingsoverzicht
            </h1>
            <p className="text-sm text-[var(--brand-blue-soft)]">
              Bekijk je voortgang, open modules en ga direct door met leren.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" className="bg-white">
              <Link href="/api/reports/progress.csv">Export voortgang</Link>
            </Button>
            <Button
              asChild
              className="bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)]"
            >
              <Link href="/dashboard/courses">Open trainingen</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {widgets.map((widget) => (
            <Card key={widget.title} className="border-[var(--brand-border)] bg-white/90">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm font-medium text-[var(--brand-blue-soft)]">
                  {widget.title}
                  <widget.icon className="size-4 text-[var(--brand-orange)]" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
                  {widget.value}
                </p>
                <p className="mt-1 text-xs text-[var(--brand-blue-subtle)]">{widget.hint}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader>
              <CardTitle className="font-[var(--font-space-grotesk)] text-lg">Snelle actie</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[var(--brand-blue-muted)]">
              {firstCourse ? (
                <>
                  <p>- Ga door met: {firstCourse.title}</p>
                  <p>- Open modules en update je voortgang per les.</p>
                  <Button
                    asChild
                    className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
                  >
                    <Link href={`/dashboard/courses/${firstCourse.id}`}>Verder met training</Link>
                  </Button>
                </>
              ) : (
                <>
                  <p>- Er zijn nog geen trainingen beschikbaar.</p>
                  <p>- Voeg in admin een gepubliceerde training toe.</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader>
              <CardTitle className="font-[var(--font-space-grotesk)] text-lg">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[var(--brand-blue-muted)]">
              <p>- Cursusinhoud is gestructureerd in modules en lessen.</p>
              <p>- Notities en voortgang kunnen per les worden opgeslagen.</p>
              <p>- Q&A werkt per training met threads en antwoorden.</p>
              <p>- Certificaatlogica volgt regel: 100% afronding + toets.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
