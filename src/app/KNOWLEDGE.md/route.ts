import { knowledgeMarkdown } from "@/lib/knowledge-resources";

export function GET() {
  return new Response(knowledgeMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
