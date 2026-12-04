// Datos estructurados Schema.org (JSON-LD). Componente de servidor: escapa «<»
// para que un valor no pueda cerrar el <script> (guía de JSON-LD de Next).
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
