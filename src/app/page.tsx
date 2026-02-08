import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  FileText,
  MessageCircle,
  Shield,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const coreFeatures = [
  {
    icon: BadgeCheck,
    title: "Certificering",
    description:
      "Automatische certificaatuitgifte na afronding en toets, inclusief online verificatie en download.",
  },
  {
    icon: MessageCircle,
    title: "Module Q&A",
    description:
      "Cursisten stellen vragen per module of les. Trainers en admins beantwoorden en modereren.",
  },
  {
    icon: Users,
    title: "Teambeheer (B2B)",
    description:
      "Organisaties met teams, seat-bundles en rolgebaseerde toegang voor managers en trainers.",
  },
  {
    icon: CreditCard,
    title: "Betalingen",
    description:
      "Mollie checkout met coupons en bulk seats voor zakelijke aankopen.",
  },
  {
    icon: FileText,
    title: "Rapportage",
    description:
      "CSV-export en read-only API keys voor externe BI-koppelingen.",
  },
  {
    icon: Shield,
    title: "Security",
    description:
      "Rollen, RLS, auditlog en verplichte 2FA voor admin- en traineraccounts.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_46%,_var(--brand-surface-muted)_100%)] pb-20">
      <section className="border-b border-[var(--brand-orange)] bg-[radial-gradient(circle_at_15%_20%,_var(--brand-blue-glow)_0%,_var(--brand-blue)_55%,_var(--brand-blue)_100%)]">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="mb-6 flex items-center justify-between">
            <div className="font-[var(--font-space-grotesk)] text-xl font-semibold tracking-tight text-white">
              MaasISO E-learning
            </div>
            <Badge className="rounded-full bg-[var(--brand-orange)] px-3 py-1 text-xs text-white hover:bg-[var(--brand-orange)]">
              v1.0 Foundation
            </Badge>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h1 className="font-[var(--font-space-grotesk)] text-4xl font-semibold leading-tight text-white md:text-6xl">
                ISO-trainingen verkopen, beheren en certificeren in een platform.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/90 md:text-lg">
                Deze implementatie levert de technische basis voor jouw LMS met betalingen,
                toegangscodes, Q&A, notities, certificaten, teambeheer en admin-workflows.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-full bg-[var(--brand-orange)] px-6 text-white hover:bg-[var(--brand-orange-hover)]"
                >
                  <Link href="/dashboard">
                    Open Dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full border-white/70 bg-white/10 px-6 text-white hover:bg-white/20"
                >
                  <Link href="/admin">Open Admin</Link>
                </Button>
              </div>
            </div>

            <Card className="border-[var(--brand-border)] bg-white/95 backdrop-blur">
              <CardHeader>
                <CardTitle className="font-[var(--font-space-grotesk)] text-xl">Platformstatus</CardTitle>
                <CardDescription>MVP-v1.0 technische basis geactiveerd</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-[var(--brand-blue)]">
                <p>- Next.js + TypeScript + shadcn/ui</p>
                <p>- Supabase schema + RLS startset</p>
                <p>- Mollie routes + webhook flow</p>
                <p>- Organisaties, teams en seats</p>
                <p>- Certificaat API en PDF-download</p>
                <p>- Rapportage CSV + API key endpoints</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between gap-3">
          <h2 className="font-[var(--font-space-grotesk)] text-2xl font-semibold text-[var(--brand-blue)] md:text-3xl">
            Kernmodules
          </h2>
          <p className="text-sm text-[var(--brand-blue-soft)]">
            Uit jouw gekozen scope v1.0 + voorbereiding v1.1
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {coreFeatures.map((feature) => (
            <Card key={feature.title} className="border-[var(--brand-border)] bg-white/90">
              <CardHeader>
                <feature.icon className="size-5 text-[var(--brand-orange)]" />
                <CardTitle className="font-[var(--font-space-grotesk)] text-lg">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-[var(--brand-blue-muted)]">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
