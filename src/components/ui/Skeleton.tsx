import type { CSSProperties } from 'react';
import { cn } from '@/utils/classNames';

export interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return <div className={cn('skeleton rounded-lg', className)} style={style} />;
}
