/**
 * Navigation Component
 * Provides consistent navigation across the app
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from './ui/button';

export function Navigation() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold text-gray-900">
            KMP
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/upload">
              <Button
                variant={isActive('/upload') ? 'primary' : 'ghost'}
                size="sm"
              >
                Upload
              </Button>
            </Link>
            <Link href="/search">
              <Button
                variant={isActive('/search') ? 'primary' : 'ghost'}
                size="sm"
              >
                Search
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}


