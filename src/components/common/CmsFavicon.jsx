import { useEffect } from "react";
import { useShell } from "@/hooks/useCms";
import { mediaUrl } from "@/lib/cms/client";

/** Keep the bundled favicon until a published replacement actually loads. */
export function CmsFavicon() {
  const cms = useShell();
  const src = mediaUrl(cms?.shell?.favicon, cms?.lang, cms?.etag);
  useEffect(() => {
    const link = document.querySelector('link[rel="icon"]');
    if (!src || !link) return;
    const original = { href: link.href, type: link.type };
    const image = new Image();
    image.onload = () => {
      link.removeAttribute("type");
      link.href = src;
    };
    image.src = src;
    return () => {
      image.onload = null;
      Object.assign(link, original);
    };
  }, [src]);
  return null;
}
