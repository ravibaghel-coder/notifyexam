'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value?: string;
  placeholder?: string;
  onSearch: (q: string) => void;
  className?: string;
  large?: boolean;
}

export function SearchBar({ value = '', placeholder = 'Search exams...', onSearch, className, large }: SearchBarProps) {
  const [input, setInput] = useState(value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(input.trim());
  };

  const handleClear = () => {
    setInput('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="relative flex items-center">
        <Search className={`absolute left-3 text-muted-foreground ${large ? 'h-5 w-5' : 'h-4 w-4'}`} />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-10 pr-10 border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all
            ${large ? 'py-3.5 text-base' : 'py-2.5 text-sm'}`}
        />
        {input && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-10 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={`absolute right-2 px-2 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90`}
        >
          Go
        </button>
      </div>
    </form>
  );
}
