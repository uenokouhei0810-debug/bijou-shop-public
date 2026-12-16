"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/cart-store";

/** 表示されたらカートを空にする（支払いが確認できた購入完了ページでだけ使う） */
export function ClearCart() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
