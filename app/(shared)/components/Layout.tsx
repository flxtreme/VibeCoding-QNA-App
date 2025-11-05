'use client';

import { ComponentPropsWithoutRef, createContext, useContext, useLayoutEffect } from 'react';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useThemeToggle() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeToggle must be used within ThemeProvider');
  }
  return context;
}

function ThemeProvider({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = prefersDark ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', initialTheme);
      localStorage.setItem('theme', initialTheme);
    }
  }, []);

  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <ThemeContext.Provider value={{ toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

interface LayoutProps extends ComponentPropsWithoutRef<'div'> {
  children: React.ReactNode;
}

export default function Layout({ className, children, ...props }: LayoutProps) {
  return (
    <ThemeProvider>
      <div
        className={cn(
          'min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition-colors',
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ThemeProvider>
  );
}

