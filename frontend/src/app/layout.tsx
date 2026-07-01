import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://notifyexam.com'),
  title: {
    default: 'NotifyExam – Government Job Notifications, Results & Admit Cards',
    template: '%s | NotifyExam',
  },
  description:
    'Stay updated with latest government job notifications, exam results, admit cards, and exam calendar. Find SSC, Railway, UPSC, Banking, Police, and Defence job alerts.',
  keywords: [
    'government jobs', 'sarkari naukri', 'exam notification', 'admit card',
    'result', 'ssc', 'upsc', 'railway', 'banking', 'ibps', 'rrb',
  ],
  authors: [{ name: 'NotifyExam' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://notifyexam.com',
    siteName: 'NotifyExam',
    title: 'NotifyExam – Government Job Notifications',
    description: 'Your #1 source for government job notifications, results, and admit cards.',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NotifyExam – Government Job Notifications',
    description: 'Stay updated with latest government job notifications.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
