import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { acquireCms, cmsLanguage } from "@/lib/cms/client";
import { cmsText } from "@/lib/cms/content";

export const ShellContext = createContext(null);
export const HomeContext = createContext(null);

/** Each mounted page/layout owns a subscription. Hidden tabs refresh on return. */
export function useCms(resource) {
  const { i18n } = useTranslation();
  const lang = cmsLanguage(i18n.language);
  const { key } = useLocation();
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    let request;
    function refresh() {
      if (request || document.visibilityState === "hidden") return;
      request = acquireCms(resource, lang);
      const finish = (data) => {
        if (active) setResult({ lang, data });
        if (active) request.release();
        request = null;
      };
      request.promise.then(finish, () => finish(null));
    }
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      if (request) request.release();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [resource, lang, key]);
  const settled = result?.lang === lang;
  return {
    data: settled ? result.data : null,
    pending: Boolean(import.meta.env.VITE_CMS_API_BASE_URL) && !settled,
  };
}

export function useShell() {
  return useContext(ShellContext);
}

export function useHomeTranslation() {
  const copy = useContext(HomeContext);
  const { t } = useTranslation();
  return {
    t: (key, options, fallbackKey = key) =>
      cmsText(copy, key, options) ?? cmsText(copy, fallbackKey, options) ?? t(fallbackKey, options),
  };
}
