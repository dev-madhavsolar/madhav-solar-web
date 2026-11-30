import Image from "next/image";

import logo from "@/assets/logo.png";
import { siteConfig } from "@/config/site";

export function Logo({ className, preload = false }: { className?: string; preload?: boolean }) {
  return (
    <Image
      src={logo}
      alt={siteConfig.name}
      className={className}
      sizes="160px"
      preload={preload}
    />
  );
}
