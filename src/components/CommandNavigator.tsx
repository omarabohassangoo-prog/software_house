import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowLeft } from 'lucide-react';
import { ALL_ROUTES, CATEGORY_LABELS, RouteCategory } from '../data/routesRegistry';
import { useApp } from '../context/AppContext';

export function CommandNavigator() {
  const { isCommandOpen, setCommandOpen } = useApp();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<RouteCategory | 'all'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ROUTES.filter((r) => {
      const catMatch = activeCategory === 'all' || r.category === activeCategory;
      const textMatch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, activeCategory]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory, isCommandOpen]);

  useEffect(() => {
    if (!isCommandOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        const target = filtered[selectedIndex].samplePath || filtered[selectedIndex].path;
        setCommandOpen(false);
        setQuery('');
        navigate(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCommandOpen, filtered, selectedIndex, navigate, setCommandOpen]);

  if (!isCommandOpen) return null;

  const handleGo = (target: string) => {
    setCommandOpen(false);
    setQuery('');
    navigate(target);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-4 sm:pt-16 px-2.5 sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label="دليل المسارات السريع"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في 93 مساراً بالاسم أو المسار..."
            className="w-full min-h-[36px] bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg"
            aria-label="إغلاق دليل المسارات"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-3 sm:px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeCategory === 'all'
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            الكل (93)
          </button>
          {(Object.keys(CATEGORY_LABELS) as RouteCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === cat
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="max-h-[65vh] sm:max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              لا توجد مسارات مطابقة لبحثك.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGo(item.samplePath || item.path)}
                className={`w-full min-h-[48px] flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 text-right transition-colors ${
                  idx === selectedIndex
                    ? 'bg-blue-50/70 dark:bg-blue-950/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2 truncate">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.group}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="hidden xs:inline sm:inline font-mono text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 max-w-[140px] sm:max-w-none truncate" dir="ltr">
                    {item.path}
                  </span>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
