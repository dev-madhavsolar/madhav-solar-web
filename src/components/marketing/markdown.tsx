import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

type Element = NonNullable<ExtraProps["node"]>;
type ElementContent = Element["children"][number];

type ImageProps = { src: string; alt: string; title?: string };

/**
 * The admin panel appends the measured size as ?w=&h= when it inserts an upload.
 * Setting width/height lets the browser reserve the space before the image loads,
 * so the text below it does not jump.
 */
function resolveImage(src: string) {
  if (!src.startsWith("/media/")) {
    return { url: src, width: undefined, height: undefined };
  }
  const parsed = new URL(src, "http://placeholder");
  return {
    url: parsed.pathname,
    width: Number(parsed.searchParams.get("w")) || undefined,
    height: Number(parsed.searchParams.get("h")) || undefined,
  };
}

function Figure({ src, alt, title }: ImageProps) {
  const { url, width, height } = resolveImage(src);
  return (
    <figure className="not-prose my-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- sizes are unknown for images pasted by URL */}
      <img
        src={url}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="mx-auto h-auto max-w-full rounded-xl border border-border bg-muted"
      />
      {title ? (
        <figcaption className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-muted-foreground">
          {title}
        </figcaption>
      ) : null}
    </figure>
  );
}

function isWhitespace(node: ElementContent) {
  return node.type === "text" && !node.value.trim();
}

/** The image when a paragraph holds nothing else: markdown's "standalone image". */
function standaloneImage(node: Element | undefined): ImageProps | null {
  const content = node?.children.filter((child) => !isWhitespace(child)) ?? [];
  const [only] = content;
  if (content.length !== 1 || only.type !== "element" || only.tagName !== "img") {
    return null;
  }
  const { src, alt, title } = only.properties;
  if (typeof src !== "string") return null;
  return {
    src,
    alt: typeof alt === "string" ? alt : "",
    title: typeof title === "string" ? title : undefined,
  };
}

const components: Components = {
  // A lone image becomes a <figure>; leaving it inside the <p> markdown wraps it in
  // would be invalid HTML, which browsers repair unpredictably.
  p({ node, children, ...props }) {
    const image = standaloneImage(node);
    return image ? <Figure {...image} /> : <p {...props}>{children}</p>;
  },
  img({ src, alt }) {
    if (typeof src !== "string") return null;
    const { url, width, height } = resolveImage(src);
    return (
      // eslint-disable-next-line @next/next/no-img-element -- an inline image of unknown size
      <img
        src={url}
        alt={alt ?? ""}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="inline h-auto max-w-full rounded-md"
      />
    );
  },
  // A heading written as a page title must not become a second <h1>: the page has one.
  h1({ id, children }) {
    return <h2 id={id}>{children}</h2>;
  },
  a({ href, title, children }) {
    const external = href?.startsWith("http");
    return (
      <a href={href} title={title} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
};

export function Markdown({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
