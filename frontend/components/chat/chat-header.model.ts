import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

export interface ChatHeaderTab {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  customIcon?: ReactNode;
  active?: boolean;
  className?: string;
  disabled?: boolean;
  key?: string;
}