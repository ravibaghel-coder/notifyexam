import Link from 'next/link';
import { Bell, Mail, Github } from 'lucide-react';

const CATEGORY_LINKS = [
  { href: '/ssc-jobs', label: 'SSC Jobs' },
  { href: '/railway-jobs', label: 'Railway Jobs' },
  { href: '/upsc-jobs', label: 'UPSC Jobs' },
  { href: '/banking-jobs', label: 'Banking Jobs' },
  { href: '/police-jobs', label: 'Police Jobs' },
  { href: '/defence-jobs', label: 'Defence Jobs' },
];

const QUICK_LINKS = [
  { href: '/notifications', label: 'Latest Notifications' },
  { href: '/results', label: 'Results' },
  { href: '/admit-cards', label: 'Admit Cards' },
  { href: '/exam-calendar', label: 'Exam Calendar' },
  { href: '/eligibility-checker', label: 'Eligibility Checker' },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <span className="gradient-brand text-white px-2 py-0.5 rounded text-sm font-bold">NE</span>
              <span>Notify<span className="text-primary">Exam</span></span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your trusted source for government job notifications, exam results, 
              and admit cards. Never miss an opportunity.
            </p>
            <div className="flex gap-3">
              <a href="mailto:info@notifyexam.com" className="p-2 rounded-md bg-muted hover:bg-muted-foreground/20 transition-colors">
                <Mail className="h-4 w-4" />
              </a>
              <a href="https://github.com" className="p-2 rounded-md bg-muted hover:bg-muted-foreground/20 transition-colors">
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Quick Links</h3>
            <ul className="space-y-2">
              {QUICK_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Categories</h3>
            <ul className="space-y-2">
              {CATEGORY_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Stay Updated</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get the latest exam notifications directly in your inbox.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-3 py-2 text-sm rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="p-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
                <Bell className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} NotifyExam.com. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link>
            <Link href="/sitemap.xml" className="hover:text-foreground transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
