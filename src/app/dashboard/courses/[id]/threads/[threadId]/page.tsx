import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/db/supabase-admin";
import { DiscussionReplyForm } from "@/components/dashboard/discussion-reply-form";

interface PageProps {
  params: Promise<{
    id: string;
    threadId: string;
  }>;
}

interface DiscussionPostView {
  id: string;
  authorId: string;
  body: string;
  isAnswer: boolean;
  createdAt: string;
}

export default async function DiscussionThreadPage({ params }: PageProps) {
  const { id, threadId } = await params;
  const auth = await getOptionalAuthContext();

  let thread: {
    id: string;
    title: string;
    status: string;
    courseId: string;
  } | null = null;
  let posts: DiscussionPostView[] = [];

  if (!isSupabaseConfigured()) {
    const demoThreads = {
      "demo-thread-1": {
        id: "demo-thread-1",
        title: "Hoe bepalen jullie risicocriteria in de praktijk?",
        status: "open",
        posts: [
          {
            id: "demo-post-1",
            authorId: "trainer-demo",
            body: "Wij werken met kans x impact en leggen drempelwaarden vooraf vast.",
            isAnswer: true,
            createdAt: new Date().toISOString(),
          },
          {
            id: "demo-post-2",
            authorId: "student-demo",
            body: "Dank, dit helpt. Hebben jullie ook een voorbeeldmatrix?",
            isAnswer: false,
            createdAt: new Date().toISOString(),
          },
        ],
      },
      "demo-thread-2": {
        id: "demo-thread-2",
        title: "Welke KPI's werken goed voor een MKB-implementatie?",
        status: "resolved",
        posts: [
          {
            id: "demo-post-3",
            authorId: "trainer-demo",
            body: "Kies een mix van proces-KPI's en klantgerichte KPI's met maandelijkse opvolging.",
            isAnswer: true,
            createdAt: new Date().toISOString(),
          },
          {
            id: "demo-post-4",
            authorId: "student-demo",
            body: "Wij meten nu alleen klachten. Ik ga ook leverbetrouwbaarheid toevoegen.",
            isAnswer: false,
            createdAt: new Date().toISOString(),
          },
        ],
      },
      "demo-thread-3": {
        id: "demo-thread-3",
        title: "Hoe voorkom je over-documentatie in fase 3?",
        status: "open",
        posts: [
          {
            id: "demo-post-5",
            authorId: "trainer-demo",
            body: "Gebruik alleen documenten die teams echt nodig hebben in de uitvoering.",
            isAnswer: false,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    } as const;

    const selected = demoThreads[threadId as keyof typeof demoThreads];
    if (!selected) {
      notFound();
    }

    thread = {
      id: selected.id,
      title: selected.title,
      status: selected.status,
      courseId: id,
    };

    posts = [...selected.posts];
  } else {
    const admin = getSupabaseAdminClient();
    const { data: threadRaw } = await admin
      .from("discussion_threads")
      .select("id,title,status,course_id")
      .eq("id", threadId)
      .eq("course_id", id)
      .maybeSingle();

    if (!threadRaw) {
      notFound();
    }

    thread = {
      id: String(threadRaw.id),
      title: String(threadRaw.title),
      status: String(threadRaw.status),
      courseId: String(threadRaw.course_id),
    };

    const { data: postsRaw } = await admin
      .from("discussion_posts")
      .select("id,author_id,body,is_answer,created_at")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    posts = (postsRaw ?? []).map((post) => ({
      id: String(post.id),
      authorId: String(post.author_id),
      body: String(post.body),
      isAnswer: Boolean(post.is_answer),
      createdAt: String(post.created_at),
    }));
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_var(--brand-surface-soft)_0%,_var(--brand-white)_52%,_var(--brand-surface-muted)_100%)] px-6 py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge className="mb-3 rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
              Module Q&A
            </Badge>
            <h1 className="font-[var(--font-space-grotesk)] text-3xl font-semibold text-[var(--brand-blue)]">
              {thread.title}
            </h1>
            <p className="text-sm text-[var(--brand-blue-soft)]">Status: {thread.status}</p>
          </div>
          <Button asChild variant="outline" className="bg-white">
            <Link href={`/dashboard/courses/${id}`}>Terug naar training</Link>
          </Button>
        </div>

        <Card className="border-[var(--brand-border)] bg-white">
          <CardHeader>
            <CardTitle className="font-[var(--font-space-grotesk)] text-lg text-[var(--brand-blue)]">
              Reacties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {posts.length === 0 ? (
              <p className="text-sm text-[var(--brand-blue-muted)]">Nog geen reacties.</p>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="rounded-lg border border-[var(--brand-border)] p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-xs text-[var(--brand-blue-subtle)]">Auteur: {post.authorId}</p>
                    {post.isAnswer ? (
                      <Badge className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green)]">
                        Gemarkeerd antwoord
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-[var(--brand-blue-muted)]">{post.body}</p>
                  <p className="mt-2 text-xs text-[var(--brand-blue-subtle)]">
                    {new Date(post.createdAt).toLocaleString("nl-NL")}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-[var(--brand-border)] bg-white">
          <CardHeader>
            <CardTitle className="font-[var(--font-space-grotesk)] text-lg text-[var(--brand-blue)]">
              Reageren
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DiscussionReplyForm threadId={thread.id} canReply={Boolean(auth)} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
