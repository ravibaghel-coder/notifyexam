import Link from 'next/link';
import { Calendar, Users, Briefcase, ExternalLink, Clock, Bookmark } from 'lucide-react';
import { Exam } from '@/types';
import { cn, formatDate, getDaysLeft, getStatusBadgeClass } from '@/lib/utils';

interface ExamCardProps {
  exam: Exam;
  onSave?: (id: string) => void;
  isSaved?: boolean;
  compact?: boolean;
}

export function ExamCard({ exam, onSave, isSaved, compact }: ExamCardProps) {
  const daysLeft = getDaysLeft(exam.applicationEnd);
  const isUrgent = daysLeft <= 7 && daysLeft > 0;

  return (
    <div className={cn(
      'group relative bg-card border rounded-xl p-5 card-hover',
      isUrgent && 'border-amber-400/50 dark:border-amber-600/40'
    )}>
      {/* Urgent badge */}
      {isUrgent && (
        <div className="absolute -top-2.5 left-4 px-2 py-0.5 bg-amber-500 text-white text-xs font-semibold rounded-full">
          {daysLeft === 0 ? 'Last day!' : `${daysLeft}d left`}
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              getStatusBadgeClass(exam.status)
            )}>
              {exam.status}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {exam.category?.name}
            </span>
          </div>
          <h3 className="font-semibold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {exam.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5 truncate">
            {exam.department}
          </p>
        </div>
        {onSave && (
          <button
            onClick={() => onSave(exam.id)}
            className={cn(
              'flex-shrink-0 p-1.5 rounded-md transition-colors',
              isSaved
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
            )}
            aria-label={isSaved ? 'Unsave exam' : 'Save exam'}
          >
            <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} />
          </button>
        )}
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4">
          <div className="flex items-center gap-1.5 text-sm">
            <Users className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">Vacancies:</span>
            <span className="font-medium">{exam.vacancies.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Briefcase className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="font-medium truncate">{exam.salary}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm col-span-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">Last date:</span>
            <span className={cn(
              'font-medium',
              daysLeft <= 3 && daysLeft > 0 ? 'text-red-600' : ''
            )}>
              {formatDate(exam.applicationEnd)}
            </span>
          </div>
          {exam.examDate && (
            <div className="flex items-center gap-1.5 text-sm col-span-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground">Exam date:</span>
              <span className="font-medium">{formatDate(exam.examDate)}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Link
          href={`/notifications/${exam.slug}`}
          className="flex-1 text-center px-3 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          View Details
        </Link>
        <a
          href={exam.officialWebsite}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 text-sm font-medium border rounded-lg hover:bg-muted transition-colors flex items-center gap-1"
        >
          Apply <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
