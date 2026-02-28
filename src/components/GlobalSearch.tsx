import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { getData, setData } from '@/utils/storage';
import {
  Search, X, Users, CalendarDays, FileText, Clock,
  ArrowRight, Trash2, Command,
} from 'lucide-react';

const RECENT_SEARCHES_KEY = 'recentSearches';
const MAX_RECENT = 8;
const MAX_RESULTS_PER_CATEGORY = 5;

interface SearchResult {
  id: string;
  type: 'patient' | 'appointment' | 'prescription';
  title: string;
  subtitle: string;
  meta?: string;
  matchScore: number;
}

interface RecentSearch {
  query: string;
  timestamp: number;
}

// Fuzzy match scoring — returns 0 if no match, higher = better match
function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // Exact match
  if (t === q) return 100;
  // Starts with
  if (t.startsWith(q)) return 90;
  // Contains exact substring
  if (t.includes(q)) return 70;

  // Fuzzy character-by-character match
  let qIdx = 0;
  let score = 0;
  let consecutiveBonus = 0;
  let lastMatchIdx = -2;

  for (let tIdx = 0; tIdx < t.length && qIdx < q.length; tIdx++) {
    if (t[tIdx] === q[qIdx]) {
      score += 10;
      // Bonus for consecutive matches
      if (tIdx === lastMatchIdx + 1) {
        consecutiveBonus += 5;
        score += consecutiveBonus;
      } else {
        consecutiveBonus = 0;
      }
      // Bonus for matching at word boundaries
      if (tIdx === 0 || t[tIdx - 1] === ' ' || t[tIdx - 1] === '-' || t[tIdx - 1] === '.') {
        score += 15;
      }
      lastMatchIdx = tIdx;
      qIdx++;
    }
  }

  // All query characters must be found
  if (qIdx < q.length) return 0;

  // Penalize long targets (prefer shorter, more relevant matches)
  score -= Math.max(0, (t.length - q.length) * 0.5);

  return Math.max(1, score);
}

// Highlight matched characters in text
function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const idx = t.indexOf(q);

  if (idx >= 0) {
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-violet-200 dark:bg-violet-700/50 text-violet-900 dark:text-violet-100 rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
        {text.slice(idx + q.length)}
      </>
    );
  }

  // Fuzzy highlight — highlight each matched character
  const result: React.ReactNode[] = [];
  let qIdx = 0;
  for (let i = 0; i < text.length; i++) {
    if (qIdx < q.length && text[i].toLowerCase() === q[qIdx]) {
      result.push(
        <mark key={i} className="bg-violet-200 dark:bg-violet-700/50 text-violet-900 dark:text-violet-100 rounded-sm">{text[i]}</mark>
      );
      qIdx++;
    } else {
      result.push(text[i]);
    }
  }
  return <>{result}</>;
}

const typeConfig = {
  patient: { icon: Users, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30', label: 'Patients', page: 'patients' as const },
  appointment: { icon: CalendarDays, color: 'text-teal-500', bg: 'bg-teal-100 dark:bg-teal-900/30', label: 'Appointments', page: 'appointments' as const },
  prescription: { icon: FileText, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', label: 'Prescriptions', page: 'prescriptions' as const },
};

const GlobalSearch: React.FC = () => {
  const { patients, appointments, prescriptions, navigateToItem } = useAppContext();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches
  useEffect(() => {
    const stored = getData<RecentSearch[]>(RECENT_SEARCHES_KEY);
    if (stored) setRecentSearches(stored);
  }, []);

  // Keyboard shortcut: Ctrl+K / Cmd+K to focus search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Search across all entities
  const results = useMemo((): SearchResult[] => {
    if (!query.trim() || query.length < 2) return [];

    const allResults: SearchResult[] = [];

    // Search patients
    patients.forEach(p => {
      const fields = [p.name, p.email, p.phone, p.bloodGroup, p.address, p.medicalHistory].join(' ');
      const score = Math.max(
        fuzzyScore(query, p.name) * 1.5, // Boost name matches
        fuzzyScore(query, p.email),
        fuzzyScore(query, p.phone),
        fuzzyScore(query, p.bloodGroup),
        fuzzyScore(query, p.medicalHistory),
        fuzzyScore(query, fields) * 0.5,
      );
      if (score > 0) {
        allResults.push({
          id: p.id,
          type: 'patient',
          title: p.name,
          subtitle: `${p.age} yrs, ${p.gender} — ${p.bloodGroup || 'N/A'}`,
          meta: p.phone,
          matchScore: score,
        });
      }
    });

    // Search appointments
    appointments.forEach(a => {
      const fields = [a.patientName, a.type, a.status, a.date, a.notes].join(' ');
      const score = Math.max(
        fuzzyScore(query, a.patientName) * 1.5,
        fuzzyScore(query, a.type),
        fuzzyScore(query, a.status),
        fuzzyScore(query, a.notes || ''),
        fuzzyScore(query, fields) * 0.5,
      );
      if (score > 0) {
        allResults.push({
          id: a.id,
          type: 'appointment',
          title: a.patientName,
          subtitle: `${a.type} — ${a.status}`,
          meta: `${a.date} at ${a.time}`,
          matchScore: score,
        });
      }
    });

    // Search prescriptions
    prescriptions.forEach(rx => {
      const medNames = rx.medicines.map(m => m.name).join(', ');
      const fields = [rx.patientName, rx.diagnosis, medNames, rx.notes].join(' ');
      const score = Math.max(
        fuzzyScore(query, rx.patientName) * 1.5,
        fuzzyScore(query, rx.diagnosis) * 1.3,
        fuzzyScore(query, medNames),
        fuzzyScore(query, fields) * 0.5,
      );
      if (score > 0) {
        allResults.push({
          id: rx.id,
          type: 'prescription',
          title: rx.patientName,
          subtitle: rx.diagnosis,
          meta: `${rx.medicines.length} medicine${rx.medicines.length !== 1 ? 's' : ''} — ${rx.date}`,
          matchScore: score,
        });
      }
    });

    return allResults.sort((a, b) => b.matchScore - a.matchScore);
  }, [query, patients, appointments, prescriptions]);

  // Group results by type
  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    results.forEach(r => {
      if (!groups[r.type]) groups[r.type] = [];
      if (groups[r.type].length < MAX_RESULTS_PER_CATEGORY) {
        groups[r.type].push(r);
      }
    });
    return groups;
  }, [results]);

  const flatResults = useMemo(() => {
    const flat: SearchResult[] = [];
    Object.values(groupedResults).forEach(group => flat.push(...group));
    return flat;
  }, [groupedResults]);

  // Save recent search
  const saveRecentSearch = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed || trimmed.length < 2) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.query.toLowerCase() !== trimmed.toLowerCase());
      const updated = [{ query: trimmed, timestamp: Date.now() }, ...filtered].slice(0, MAX_RECENT);
      setData(RECENT_SEARCHES_KEY, updated);
      return updated;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    setData(RECENT_SEARCHES_KEY, []);
  }, []);

  const removeRecentSearch = useCallback((q: string) => {
    setRecentSearches(prev => {
      const updated = prev.filter(s => s.query !== q);
      setData(RECENT_SEARCHES_KEY, updated);
      return updated;
    });
  }, []);

  // Handle result click
  const handleResultClick = useCallback((result: SearchResult) => {
    const config = typeConfig[result.type];
    saveRecentSearch(query);
    navigateToItem(config.page, result.id);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  }, [query, navigateToItem, saveRecentSearch]);

  // Handle recent search click
  const handleRecentClick = useCallback((q: string) => {
    setQuery(q);
    setSelectedIdx(-1);
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(prev => Math.min(prev + 1, flatResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && selectedIdx >= 0 && flatResults[selectedIdx]) {
      e.preventDefault();
      handleResultClick(flatResults[selectedIdx]);
    }
  }, [flatResults, selectedIdx, handleResultClick]);

  const showDropdown = isOpen && (query.length >= 2 || recentSearches.length > 0);
  const hasResults = Object.keys(groupedResults).length > 0;

  return (
    <div ref={dropdownRef} className="relative">
      {/* Search Input */}
      <div className={`flex items-center gap-2 rounded-xl px-3 py-2 transition-all duration-200 ${
        isOpen
          ? 'bg-white dark:bg-slate-800 ring-2 ring-violet-500/40 shadow-lg shadow-violet-500/10 w-72 lg:w-96'
          : 'bg-slate-100 dark:bg-slate-800 w-64 lg:w-72'
      }`}>
        <Search className={`w-4 h-4 flex-shrink-0 transition-colors ${isOpen ? 'text-violet-500' : 'text-slate-400'}`} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search patients, appointments..."
          value={query}
          onChange={e => { setQuery(e.target.value); setSelectedIdx(-1); }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 outline-none w-full"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setSelectedIdx(-1); }}
            className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
        {!query && (
          <kbd className="hidden lg:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full right-0 mt-2 w-[420px] max-h-[480px] bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl shadow-black/10 dark:shadow-black/30 overflow-hidden z-50 animate-in fade-in-0 slide-in-from-top-2 duration-200">
          <div className="overflow-y-auto max-h-[480px]">
            {/* Recent Searches (shown when no query) */}
            {query.length < 2 && recentSearches.length > 0 && (
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recent Searches</span>
                  <button
                    onClick={clearRecentSearches}
                    className="text-[10px] text-slate-400 hover:text-red-500 transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="space-y-0.5">
                  {recentSearches.map((recent, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer group transition-colors"
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <button
                        onClick={() => handleRecentClick(recent.query)}
                        className="flex-1 text-left text-sm text-slate-700 dark:text-slate-300 truncate"
                      >
                        {recent.query}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeRecentSearch(recent.query); }}
                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                      >
                        <X className="w-3 h-3 text-slate-400" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No query yet */}
            {query.length < 2 && recentSearches.length === 0 && (
              <div className="p-8 text-center">
                <Search className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Type at least 2 characters to search</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Search across patients, appointments & prescriptions</p>
              </div>
            )}

            {/* Search Results */}
            {query.length >= 2 && (
              <>
                {!hasResults ? (
                  <div className="p-8 text-center">
                    <Search className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No results for "{query}"</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try a different search term or check spelling</p>
                  </div>
                ) : (
                  <>
                    {/* Results count */}
                    <div className="px-4 pt-3 pb-1">
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {results.length} result{results.length !== 1 ? 's' : ''} found
                      </span>
                    </div>

                    {/* Grouped results */}
                    {(['patient', 'appointment', 'prescription'] as const).map(type => {
                      const group = groupedResults[type];
                      if (!group || group.length === 0) return null;
                      const config = typeConfig[type];
                      const Icon = config.icon;

                      return (
                        <div key={type} className="px-3 pb-2">
                          <div className="flex items-center gap-2 px-2 py-1.5 mb-0.5">
                            <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                              {config.label}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-auto">
                              {group.length}{results.filter(r => r.type === type).length > MAX_RESULTS_PER_CATEGORY ? `/${results.filter(r => r.type === type).length}` : ''}
                            </span>
                          </div>
                          <div className="space-y-0.5">
                            {group.map((result, i) => {
                              const globalIdx = flatResults.indexOf(result);
                              const isSelected = globalIdx === selectedIdx;
                              return (
                                <button
                                  key={result.id}
                                  onClick={() => handleResultClick(result)}
                                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group ${
                                    isSelected
                                      ? 'bg-violet-50 dark:bg-violet-900/20 ring-1 ring-violet-200 dark:ring-violet-800'
                                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
                                  }`}
                                >
                                  <div className={`w-9 h-9 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                                    <Icon className={`w-4 h-4 ${config.color}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                      {highlightMatch(result.title, query)}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                      {highlightMatch(result.subtitle, query)}
                                    </p>
                                  </div>
                                  {result.meta && (
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0 hidden sm:block">
                                      {result.meta}
                                    </span>
                                  )}
                                  <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 transition-all ${
                                    isSelected ? 'text-violet-500 translate-x-0' : 'text-slate-300 dark:text-slate-600 -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
                                  }`} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* Footer hint */}
                    <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 dark:text-slate-500">
                        <span className="flex items-center gap-1">
                          <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-700 font-mono text-[9px]">↑↓</kbd> Navigate
                        </span>
                        <span className="flex items-center gap-1">
                          <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-700 font-mono text-[9px]">↵</kbd> Open
                        </span>
                        <span className="flex items-center gap-1">
                          <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-700 font-mono text-[9px]">esc</kbd> Close
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
