import type { AppProps } from "next/app";
import { bodyFont, displayFont } from "@/lib/fonts";
import "@/app/globals.css";
import "@/components/knowledge.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <style>{`:root{--font-body:${bodyFont.style.fontFamily};--font-display:${displayFont.style.fontFamily}}`}</style>
      <Component {...pageProps} />
    </>
  );
}
