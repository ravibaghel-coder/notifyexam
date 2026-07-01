import Link from 'next/link';
import { FileSearch, Home, Bell, FileText } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-muted/20">
      {/* Illustration */}
      <div className="relative mb-8">
        <div className="text-[120px] font-black text-muted/30 select-none leading-none">404</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="p-4 rounded-2xl bg-primary/10">
            <FileSearch className="h-12 w-12 text-primary" />
          </div>
        </div>
      </div>

      <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
      <p className="text-muted-foreground max-w-sm mb-8">
        The page you're looking for doesn't exist or has been moved. 
        Let's get you back on track.
      </p>

      {/* Quick links */}
      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Home className="h-4 w-4" /> Go Home
        </Link>
        <Link
          href="/notifications"
          className="flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
        >
          <Bell className="h-4 w-4" /> Notifications
        </Link>
        <Link
          href="/results"
          className="flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
        >
          <FileText className="h-4 w-4" /> Results
        </Link>
      </div>

      {/* Popular searches */}
      <div className="text-sm text-muted-foreground">
        <p className="mb-3 font-medium">Popular searches</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {['SSC CGL 2024', 'RRB NTPC', 'IBPS PO', 'UPSC CSE', 'SBI PO'].map((term) => (
            <Link
              key={term}
              href={`/notifications?search=${encodeURIComponent(term)}`}
              className="px-3 py-1 rounded-full bg-muted text-xs hover:bg-muted-foreground/20 transition-colors"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
