import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// Le proxy ne s'exécute que sur l'administration : la boutique n'est pas touchée.
export const config = {
  matcher: ["/admin/:path*"],
};