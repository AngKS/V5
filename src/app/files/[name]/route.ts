import { blobFileUrl, isPortfolioFile } from "@/lib/files";
import { profile } from "@/content/profile";
import { HELLO, MANUAL } from "@/lib/terminal";

export async function GET(
  request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  if (!isPortfolioFile(name))
    return new Response("File not found", { status: 404 });
  // Preserve old links; the PDF itself is a static asset served by Vercel.
  if (name === "resume.pdf")
    return Response.redirect(new URL(profile.resume, request.url), 307);
  // Provider/privacy guidance must track the deployed code, not an old Blob copy.
  if (name === "USER_MANUAL.md") return textResponse(MANUAL);
  let url: string | null;
  try {
    url = blobFileUrl(name);
  } catch {
    return new Response("File storage is not configured correctly.", {
      status: 503,
    });
  }
  const fallback = HELLO;
  if (url) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 300 },
        redirect: "error",
      });
      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let text = "",
          size = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 64 * 1024) {
            await reader.cancel();
            throw new Error("Document too large");
          }
          text += decoder.decode(value, { stream: true });
        }
        return textResponse(text + decoder.decode());
      }
    } catch {
      /* Public instructions remain available during storage outages. */
    }
  }
  return textResponse(fallback);
}
function textResponse(text: string) {
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=60",
    },
  });
}
