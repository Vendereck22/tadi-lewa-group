import { describeDbError } from "@/lib/db";
import { unsubscribe } from "@/lib/unsubscribe";

// Bouton « Se désabonner » affiché par Gmail et d'autres messageries (RFC 8058) : elles envoient un POST.
// Pas de GET : les antivirus ouvrent les liens des emails et désabonneraient tout le monde.
export async function POST(request: Request) {
  try {
    const done = await unsubscribe(new URL(request.url).searchParams.get("jeton"));
    return new Response(null, { status: done ? 200 : 404 });
  } catch (error) {
    console.error("[newsletter] désabonnement impossible :", describeDbError(error));
    return new Response(null, { status: 503 });
  }
}
