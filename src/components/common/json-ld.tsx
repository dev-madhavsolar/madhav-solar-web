/**
 * Structured data is emitted as a plain script tag rather than through next/script:
 * crawlers must see it in the server-rendered HTML, not after hydration.
 */
export function JsonLd({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" escaped so a value containing "</script>" cannot end the tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}
