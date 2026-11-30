import { Reveal } from "@/components/motion/reveal";
import { processSteps } from "@/config/content";

export function ProcessSteps() {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {processSteps.map((step, index) => (
        <Reveal
          as="li"
          key={step.title}
          delay={index * 80}
          className="group relative flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-card p-6 transition-[border-color,box-shadow] duration-base hover:border-brand/60 hover:shadow-card"
        >
          <span
            aria-hidden
            className="absolute -top-3 -right-1 font-display text-7xl font-bold text-secondary transition-colors duration-base group-hover:text-accent"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="relative flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <step.icon className="size-5" aria-hidden />
          </span>
          <h3 className="relative font-sans text-base font-semibold">{step.title}</h3>
          <p className="relative text-sm leading-relaxed text-muted-foreground">{step.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
