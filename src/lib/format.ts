import { placeholder } from "@/data/site";

/**
 * 価格を「¥1,200（税込）」の形にする（表示専用）。
 * 価格が未定（null）のときは「価格未定」を返す。
 */
export function formatPrice(price: number | null): string {
  if (price === null) {
    return placeholder.price;
  }
  return `¥${price.toLocaleString("ja-JP")}（税込）`;
}
