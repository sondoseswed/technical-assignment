import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DocumentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="mb-6">
            <Link href="/search">
              <Button variant="ghost" size="sm">
                ← Back to Search
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Document Details
          </h1>
          <p className="text-gray-600">
            Document ID: {params.id}
          </p>
          <p className="text-gray-500 text-sm mt-4">
            This is a placeholder page. In a real application, this would
            display the full document details, preview, and download options.
          </p>
        </div>
      </div>
    </div>
  );
}


