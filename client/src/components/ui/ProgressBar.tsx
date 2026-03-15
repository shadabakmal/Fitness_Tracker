interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string; // Add this
  className?: string;
}

export default function ProgressBar({ 
  value, 
  max = 100, 
  color = 'bg-emerald-500', // Default to emerald if no color is passed
  className = '' 
}: ProgressBarProps) {

    const percentage = Math.min(Math.round((value / max) * 100), 100);
    const isOverLimit = value > max;

    return (
        <div className={`w-full ${className}`}>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden h-2.5">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ease-out 
                    ${isOverLimit ? 'bg-red-500' : color}`} 
                  style={{ width: `${percentage}%` }} 
                />
            </div>
        </div>
    );
}