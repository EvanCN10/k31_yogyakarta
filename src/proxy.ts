import { NextResponse } from "next/server";

/**
 * Guard boundary Next.js 16 (pengganti middleware.ts sesuai INV-10 FLOW.md).
 * Catatan fase UI-only: rute /petugas dan /admin/* dibiarkan terbuka untuk peninjauan antarmuka;
 * penegakan token sesi + RBAC aktif saat integrasi backend disambungkan.
 */
export function proxy() {
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)",
  ],
};
