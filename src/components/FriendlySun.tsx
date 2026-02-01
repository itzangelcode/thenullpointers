import { cn } from "@/lib/utils";

interface FriendlySunProps {
  className?: string;
}

export function FriendlySun({ className }: FriendlySunProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={cn("w-24 h-24", className)}
      aria-hidden="true"
    >
      {/* Sun rays */}
      <g className="origin-center animate-[spin_20s_linear_infinite]" style={{ transformOrigin: '60px 60px' }}>
        {[...Array(12)].map((_, i) => (
          <line
            key={i}
            x1="60"
            y1="10"
            x2="60"
            y2="20"
            stroke="hsl(var(--primary))"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${i * 30} 60 60)`}
            opacity="0.6"
          />
        ))}
      </g>
      
      {/* Main sun body */}
      <circle
        cx="60"
        cy="60"
        r="35"
        fill="hsl(40 90% 65%)"
        className="drop-shadow-md"
      />
      
      {/* Subtle gradient overlay */}
      <circle
        cx="60"
        cy="60"
        r="35"
        fill="url(#sunGradient)"
      />
      
      {/* Blush cheeks */}
      <ellipse cx="42" cy="65" rx="6" ry="4" fill="hsl(15 70% 75%)" opacity="0.6" />
      <ellipse cx="78" cy="65" rx="6" ry="4" fill="hsl(15 70% 75%)" opacity="0.6" />
      
      {/* Happy eyes */}
      <ellipse cx="48" cy="55" rx="4" ry="5" fill="hsl(25 30% 25%)" />
      <ellipse cx="72" cy="55" rx="4" ry="5" fill="hsl(25 30% 25%)" />
      
      {/* Eye highlights */}
      <circle cx="49" cy="53" r="1.5" fill="white" />
      <circle cx="73" cy="53" r="1.5" fill="white" />
      
      {/* Smile */}
      <path
        d="M 48 70 Q 60 82 72 70"
        stroke="hsl(25 30% 25%)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      
      <defs>
        <radialGradient id="sunGradient" cx="40%" cy="40%">
          <stop offset="0%" stopColor="hsl(45 100% 80%)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="hsl(35 90% 60%)" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
