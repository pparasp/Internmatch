import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, MapPin, DollarSign, Wifi, Filter,
  Briefcase, Clock, ChevronRight, X,
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Marketing', 'Design', 'Education', 'Media'];

export default function InternshipsPage() {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [pagination, setPagination]   = useState({});
  const [loading, setLoading]         = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: '', location: '', remote: false, industry: '', minStipend: '',
  });
  const [page, setPage] = useState(1);

  const fetchInternships = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...filters };
      if (!params.search) delete params.search;
      if (!params.location) delete params.location;
      if (!params.remote) delete params.remote;
      if (!params.industry) delete params.industry;
      if (!params.minStipend) delete params.minStipend;

      const { data } = await api.get('/internships', { params });
      setInternships(data.data);
      setPagination(data.pagination);
    } catch {
      // handle silently
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchInternships(); }, [fetchInternships]);

  const setFilter = (k, v) => { setFilters(p => ({ ...p, [k]: v })); setPage(1); };
  const clearFilters = () => { setFilters({ search: '', location: '', remote: false, industry: '', minStipend: '' }); setPage(1); };
  const hasFilters = filters.search || filters.location || filters.remote || filters.industry || filters.minStipend;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Explore Internships</h1>
        <p className="text-white/40">
          {pagination.total ? `${pagination.total} opportunities found` : 'Searching…'}
        </p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
            placeholder="Search by title, company, or skill…"
            className="input-field pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={clsx('btn-secondary gap-2', showFilters && 'border-brand-500/40 text-brand-300')}
        >
          <Filter size={16} />
          Filters
          {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-500" />}
        </button>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Location</label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text" value={filters.location}
                  onChange={e => setFilter('location', e.target.value)}
                  placeholder="City or country" className="input-field pl-8 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Industry</label>
              <select value={filters.industry} onChange={e => setFilter('industry', e.target.value)}
                className="input-field py-2 text-sm">
                <option value="">All industries</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Min. Stipend ($/mo)</label>
              <div className="relative">
                <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="number" value={filters.minStipend}
                  onChange={e => setFilter('minStipend', e.target.value)}
                  placeholder="500" className="input-field pl-8 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer mt-5">
                <div
                  onClick={() => setFilter('remote', !filters.remote)}
                  className={clsx(
                    'w-10 h-6 rounded-full transition-colors relative cursor-pointer',
                    filters.remote ? 'bg-brand-600' : 'bg-white/10'
                  )}
                >
                  <div className={clsx(
                    'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                    filters.remote ? 'translate-x-5' : 'translate-x-1'
                  )} />
                </div>
                <span className="text-sm text-white/70">Remote only</span>
                <Wifi size={14} className="text-white/30" />
              </label>
              {hasFilters && (
                <button onClick={clearFilters} className="btn-ghost text-sm text-red-400 hover:text-red-300 py-1">
                  <X size={14} /> Clear filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 animate-pulse space-y-3">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-white/05 rounded w-1/2" />
                </div>
              </div>
              <div className="h-12 bg-white/05 rounded" />
              <div className="flex gap-2">
                <div className="h-6 bg-white/10 rounded-full w-16" />
                <div className="h-6 bg-white/10 rounded-full w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : internships.length === 0 ? (
        <div className="text-center py-24 glass rounded-2xl">
          <Briefcase size={40} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-lg font-medium">No internships found</p>
          <p className="text-white/30 text-sm mt-1">Try adjusting your filters</p>
          <button onClick={clearFilters} className="btn-primary mt-6">Clear Filters</button>
        </div>
      ) : (
        <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {internships.map((job, i) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <InternshipCard job={job} showMatch={!!user} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-secondary py-2 px-4 text-sm disabled:opacity-30">Prev</button>
          <span className="flex items-center px-4 text-sm text-white/50">
            {page} / {pagination.pages}
          </span>
          <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
            className="btn-secondary py-2 px-4 text-sm disabled:opacity-30">Next</button>
        </div>
      )}
    </div>
  );
}

export function InternshipCard({ job, showMatch = false }) {
  const matchColor =
    job.matchScore >= 70 ? 'badge-green' :
    job.matchScore >= 40 ? 'badge-amber' : 'badge-red';

  return (
    <Link to={`/internships/${job._id}`}>
      <div className="glass glass-hover rounded-2xl p-5 h-full flex flex-col group">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-700 to-blue-700 flex items-center justify-center text-base font-bold text-white shrink-0">
            {job.company?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white text-sm leading-tight truncate group-hover:text-brand-300 transition-colors">
              {job.title}
            </h3>
            <p className="text-xs text-white/50 mt-0.5">{job.company}</p>
          </div>
          {showMatch && job.matchScore != null && (
            <span className={clsx('badge shrink-0', matchColor)}>{job.matchScore}%</span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-white/40 leading-relaxed line-clamp-2 flex-1 mb-4">
          {job.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills?.slice(0, 3).map(s => (
            <span key={s} className="badge-purple text-[10px] px-2 py-0.5">{s}</span>
          ))}
          {job.skills?.length > 3 && (
            <span className="text-[10px] text-white/30">+{job.skills.length - 3}</span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 text-xs text-white/40 pt-3 border-t border-white/[0.06]">
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {job.isRemote ? 'Remote' : job.location}
          </span>
          {job.stipend?.amount && (
            <span className="flex items-center gap-1">
              <DollarSign size={11} /> ${job.stipend.amount}/{job.stipend.period || 'mo'}
            </span>
          )}
          <span className="ml-auto flex items-center gap-1">
            <Clock size={11} /> {timeAgo(job.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}
