import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 text-center" gradientBorder>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
          <Compass className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <p className="font-heading mt-4 text-4xl font-bold text-slate-900 tabular-nums dark:text-white">
          404
        </p>
        <h2 className="font-heading mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/">
            <Button>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
