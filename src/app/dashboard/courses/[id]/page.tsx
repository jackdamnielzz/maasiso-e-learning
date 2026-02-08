import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getCourseWorkspaceData } from "@/lib/services/learning";
import { CoursePlayer } from "@/components/dashboard/course-player";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

function formatPrice(priceCents: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(priceCents / 100);
}

function formatStudyTime(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  if (minutes === 0) {
    return `${hours} uur`;
  }

  return `${hours}u ${minutes}m`;
}

export default async function CourseWorkspacePage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getOptionalAuthContext();
  const data = await getCourseWorkspaceData(id, auth);

  if (!data) {
    notFound();
  }

  const canInteract = Boolean(auth && data.course.isEnrolled);
  const totalDurationMinutes = data.modules.reduce(
    (moduleTotal, module) =>
      moduleTotal +
      module.lessons.reduce(
        (lessonTotal, lesson) => lessonTotal + (lesson.durationMinutes ?? 0),
        0,
      ),
    0,
  );

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_52%,_var(--brand-surface-muted)_100%)] px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge className="mb-3 rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
              Training
            </Badge>
            <h1 className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
              {data.course.title}
            </h1>
            <p className="max-w-3xl text-sm text-[var(--brand-blue-soft)]">
              {data.course.description ?? "Geen beschrijving beschikbaar."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" className="bg-white">
              <Link href="/dashboard/courses">Alle trainingen</Link>
            </Button>
            <Button asChild variant="outline" className="bg-white">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-[var(--brand-blue-soft)]">Voortgang totaal</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
                {data.overallProgress}%
              </p>
            </CardContent>
          </Card>
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-[var(--brand-blue-soft)]">Afgeronde lessen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
                {data.completedLessons}/{data.totalLessons}
              </p>
            </CardContent>
          </Card>
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-[var(--brand-blue-soft)]">Toegang</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--brand-blue-muted)]">
                {data.course.isEnrolled ? "Actief" : "Nog niet ingeschreven"}
              </p>
            </CardContent>
          </Card>
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-[var(--brand-blue-soft)]">Prijs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
                {formatPrice(data.course.priceCents)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-[var(--brand-blue-soft)]">Geschatte studietijd</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
                {formatStudyTime(totalDurationMinutes)}
              </p>
            </CardContent>
          </Card>
        </div>

        {!canInteract ? (
          <Card className="border-[var(--brand-border)] bg-white">
            <CardContent className="pt-6 text-sm text-[var(--brand-blue-muted)]">
              Log in met een actief account en toegang tot deze training om voortgang en notities op te
              slaan.
            </CardContent>
          </Card>
        ) : null}

        <CoursePlayer
          courseId={data.course.id}
          modules={data.modules}
          discussions={data.discussions}
          canInteract={canInteract}
        />
      </div>
    </main>
  );
}
