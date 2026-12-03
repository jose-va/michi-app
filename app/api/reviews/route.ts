import {
  handleReviewsRequest,
  readReviewsConfig,
  reviewsResponse,
} from "@/service/ReviewsEnrichmentService";

/**
 * `GET /api/reviews`: reseñas de Google de Michi pedidas por el navegador en
 * cada visita a `/location` (spec 004, RF-1, RF-2, RF-8, RF-16; RNF-2; plan
 * §3.1, D1 y D3). Sin caché: los route handlers `GET` no se cachean por
 * defecto y leer `request.headers` hace la ruta dinámica; la respuesta lleva
 * siempre `Cache-Control: no-store, max-age=0`.
 */
export async function GET(request: Request): Promise<Response> {
  const result = await handleReviewsRequest({
    userAgent: request.headers.get("user-agent"),
    config: readReviewsConfig(process.env),
    fetcher: fetch,
    signal: request.signal,
  });
  return reviewsResponse(result);
}
