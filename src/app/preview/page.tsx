import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import Portfolio from "./portfolio";

export const metadata: Metadata = {
  title: "占部 駿祐 | URABE TOWN プレビュー",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  if (process.env.NODE_ENV === "production") permanentRedirect("/");
  return <Portfolio preview />;
}
