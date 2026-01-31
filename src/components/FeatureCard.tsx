import { cn } from "@/lib/utils";
import { Search, Sparkles, MessageCircle } from "lucide-react";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: "decoder" | "simplify" | "tone";
  isActive: boolean;
  onClick: () => void;
}

const iconMap = {
  decoder: Search,
  simplify: Sparkles,
  tone: MessageCircle,
};

const colorMap = {
  decoder: {
    bg: "bg-decoder-light",
    border: "border-decoder/30",
    text: "text-decoder",
    activeBg: "bg-decoder",
    activeText: "text-primary-foreground",
  },
  simplify: {
    bg: "bg-simplify-light",
    border: "border-simplify/30",
    text: "text-simplify",
    activeBg: "bg-simplify",
    activeText: "text-primary-foreground",
  },
  tone: {
    bg: "bg-tone-light",
    border: "border-tone/30",
    text: "text-tone",
    activeBg: "bg-tone",
    activeText: "text-primary-foreground",
  },
};

export function FeatureCard({ title, description, icon, isActive, onClick }: FeatureCardProps) {
  const Icon = iconMap[icon];
  const colors = colorMap[icon];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center p-6 rounded-xl border-2 transition-all duration-200",
        "focus-visible:ring-offset-4 hover:scale-[1.02] active:scale-[0.98]",
        "min-h-[140px] w-full text-center",
        isActive
          ? `${colors.activeBg} ${colors.activeText} border-transparent shadow-lg`
          : `${colors.bg} ${colors.border} hover:border-opacity-60`
      )}
      aria-pressed={isActive}
    >
      <div
        className={cn(
          "p-3 rounded-full mb-3",
          isActive ? "bg-white/20" : colors.bg
        )}
      >
        <Icon
          className={cn("w-6 h-6", isActive ? colors.activeText : colors.text)}
          aria-hidden="true"
        />
      </div>
      <h3 className="font-semibold text-lg mb-1">{title}</h3>
      <p
        className={cn(
          "text-sm",
          isActive ? "text-white/80" : "text-muted-foreground"
        )}
      >
        {description}
      </p>
    </button>
  );
}
