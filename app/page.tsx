import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Knowledge Management Platform
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Upload documents and search through your knowledge base
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/upload">
            <Button size="lg" className="w-full sm:w-auto">
              Upload Documents
            </Button>
          </Link>
          <Link href="/search">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Search Documents
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
