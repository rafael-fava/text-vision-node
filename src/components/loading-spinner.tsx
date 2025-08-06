import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils"; // Se você estiver usando tailwind-merge

interface LoadingSpinnerProps {
  className?: string;
  size?: number;
}

export const LoadingSpinner = ({
  className,
  size = 24,
}: LoadingSpinnerProps) => {
  return (
    <div className={cn("flex justify-center items-center", className)}>
      <Loader2 className="animate-spin" size={size} />
    </div>
  );
};

export default LoadingSpinner;