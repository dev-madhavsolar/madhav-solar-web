import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { companyStats } from "@/config/content";

export function StatsBand() {
  return (
    <dl className="grid grid-cols-2 gap-6 rounded-2xl bg-accent p-6 sm:p-8 lg:grid-cols-4">
      {companyStats.map((stat, index) => (
        <Reveal key={stat.label} delay={index * 70} className="flex flex-col-reverse gap-1">
          <dt className="text-sm text-accent-foreground">{stat.label}</dt>
          <dd className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            {"plain" in stat ? stat.value : <CountUp to={stat.value} suffix={stat.suffix} />}
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
