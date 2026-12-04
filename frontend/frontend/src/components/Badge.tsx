import { cn, DIFFICULTY_COLORS } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'difficulty';
  difficulty?: string;
  className?: string;
}

export function Badge({ children, variant = 'default', difficulty, className }: BadgeProps) {
  if (variant === 'difficulty' && difficulty) {
    return (
      <span className={cn('badge capitalize', DIFFICULTY_COLORS[difficulty] || 'bg-gray-100 text-gray-700', className)}>
        {children}
      </span>
    );
  }
  return (
    <span className={cn('badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300', className)}>
      {children}
    </span>
  );
}
