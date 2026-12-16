import type { MetadataRoute } from "next";
import { site } from "@/data/site";

/**
 * 検索エンジン向けの robots.txt
 * カート・購入完了・API は検索結果に出す必要がないので、巡回の対象から外す。
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cart", "/order/", "/api/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
