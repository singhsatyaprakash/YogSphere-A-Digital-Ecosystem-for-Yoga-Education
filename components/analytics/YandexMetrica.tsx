"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

/**
 * Yandex Metrica counter. Rendered from the root layout only when
 * NEXT_PUBLIC_YANDEX_METRICA_ID is set, so local browsing stays out of the
 * client's reports.
 *
 * Metrica counts the first page load itself but knows nothing about App Router
 * client navigations, so route changes are reported manually with `ym(id,
 * "hit", path)`. We key that off `usePathname` alone — reading
 * `useSearchParams` here would force a Suspense boundary on every page in the
 * app, and query strings are not meaningful pageviews on this site.
 */
export function YandexMetrica({ counterId }: { counterId: string }) {
  const pathname = usePathname();
  const isFirstRun = useRef(true);

  useEffect(() => {
    // The loader already reports the initial view; skip it to avoid a double hit.
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    window.ym?.(Number(counterId), "hit", window.location.href);
  }, [pathname, counterId]);

  return (
    <>
      <Script id="yandex-metrica" strategy="afterInteractive">
        {`
          (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
          m[i].l=1*new Date();
          for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
          k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
          (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

          ym(${Number(counterId)}, "init", {
            clickmap: true,
            trackLinks: true,
            accurateTrackBounce: true,
            webvisor: true
          });
        `}
      </Script>
      <noscript>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://mc.yandex.ru/watch/${counterId}`}
            style={{ position: "absolute", left: "-9999px" }}
            alt=""
          />
        </div>
      </noscript>
    </>
  );
}
