'use client';

import { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

interface SectionProps extends ComponentPropsWithoutRef<'div'> {
  children: React.ReactNode;
}

export default function Section({ className, children, ...props }: SectionProps) {
  return (
    <div className={cn('section', className)} {...props}>
      <div className="container">
        {children}
      </div>
    </div>
  );
}

