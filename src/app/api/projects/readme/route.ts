import { publicRepository } from "@/lib/projects";
import { projectReadme, validRepo } from "@/lib/project-readme";

export async function GET(request: Request) {
  const repo = new URL(request.url).searchParams.get("repo") ?? "";
  if (!validRepo(repo)) return new Response(null, { status: 400 });
  try {
    if (!(await publicRepository(repo)))
      return new Response(null, { status: 404 });
    const markdown = await projectReadme(repo);
    if (!markdown) return new Response(null, { status: 404 });
    return new Response(markdown, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=300, s-maxage=3600",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
