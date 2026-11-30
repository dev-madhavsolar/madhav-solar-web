import { PlusIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";

/**
 * Native <details>: it opens with no JavaScript, and the answers are in the HTML
 * whether open or closed, which is what FAQ structured data requires.
 */
export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <Reveal key={item.question} delay={index * 50}>
          <details
            name="faq"
            className="group rounded-xl border border-border bg-card transition-[border-color,box-shadow] duration-base open:border-brand/60 open:shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
              <h3 className="font-sans text-base leading-snug font-semibold">{item.question}</h3>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform duration-base group-open:rotate-45">
                <PlusIcon className="size-4" aria-hidden />
              </span>
            </summary>
            <p className="px-5 pb-5 leading-relaxed text-muted-foreground">{item.answer}</p>
          </details>
        </Reveal>
      ))}
    </div>
  );
}
