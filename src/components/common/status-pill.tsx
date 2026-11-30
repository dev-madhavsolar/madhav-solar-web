import { CheckCircle2Icon, CircleSlashIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * Status always carries an icon and a word, never colour alone — a red/green
 * difference is invisible to a good share of users and disappears entirely in
 * a grayscale print.
 */
export function StatusPill({
  isActive,
  activeLabel = "Active",
  inactiveLabel = "Archived",
}: {
  isActive: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <Badge tone={isActive ? "success" : "neutral"}>
      {isActive ? <CheckCircle2Icon /> : <CircleSlashIcon />}
      {isActive ? activeLabel : inactiveLabel}
    </Badge>
  );
}
