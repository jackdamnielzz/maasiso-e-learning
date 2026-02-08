import { ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_52%,_var(--brand-surface-muted)_100%)] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge className="mb-3 rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
              Admin + Trainer
            </Badge>
            <h1 className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
              Beheeromgeving
            </h1>
            <p className="text-sm text-[var(--brand-blue-soft)]">
              Trainingen, teams, betalingen, Q&A en certificering centraal beheren.
            </p>
          </div>
          <Button className="bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)]">
            Nieuwe training
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader>
              <CardTitle className="font-[var(--font-space-grotesk)] text-lg">Training publiceren</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input id="title" placeholder="ISO 9001 Implementatie" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Prijs (EUR)</Label>
                <Input id="price" placeholder="299" type="number" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Beschrijving</Label>
                <Textarea
                  id="description"
                  placeholder="Leerdoelen, module-opbouw, toetsvoorwaarden en certificaatinformatie."
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Opslaan als draft</Button>
                <Button className="bg-[var(--brand-green)] hover:bg-[var(--brand-green-hover)]">
                  Publiceren
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--brand-border)] bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-[var(--font-space-grotesk)] text-lg">
                <Users className="size-4 text-[var(--brand-orange)]" />
                Team en security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[var(--brand-blue-muted)]">
              <p>- Rollen: admin, trainer, cursist</p>
              <p>- 2FA verplicht voor admin/trainers</p>
              <p>- Auditlog op beheeracties</p>
              <p>- Seat-bundles per organisatie</p>

              <Separator />

              <div className="rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3">
                <p className="mb-1 flex items-center gap-2 text-[var(--brand-blue)]">
                  <ShieldCheck className="size-4 text-[var(--brand-green)]" />
                  Security status
                </p>
                <p className="text-xs text-[var(--brand-blue-subtle)]">
                  RLS ingeschakeld voor user- en tenant-data (via Supabase migraties).
                </p>
              </div>

              <Button variant="outline" className="w-full bg-white">
                API key voor rapportage genereren
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
