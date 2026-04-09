import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, MapPin, Calendar, ChevronDown, XCircle, Filter } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const STATUS_CONFIG = {
  submitted:           { label: 'Submitted',        color: 'badge-blue',   dot: 'bg-blue-400' },
  under_review:        { label: 'Under Review',     color: 'badge-amber',  dot: 'bg-amber-400' },
  shortlisted:         { label: 'Shortlisted',      color: 'badge-purple', dot: 'bg-purple-400' },
  interview_scheduled: { label: 'Interview Set',    color: 'badge-purple', dot: 'bg-purple-500' },
  offered:             { label: '🎉 Offered',       color: 'badge-green',  dot: 'bg-emerald-400' },
  accepted:            { label: 'Accepted',         color: 'badge-green',  dot: 'bg-emerald-500' },
  rejected:            { label: 'Rejected',         color: 'badge-red',    dot: 'bg-red-400' },
  withdrawn:           { label: 'Withdrawn',        color: 'badge-red',    dot: 'bg-red-500' },
};

const STATUSES = Object.keys(STATUS_CONFIG);

const PIPELINE = ['submitted', 'under_review', 'shortlisted', 'interview_scheduled', 'offered'];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => { fetchApplications(); }, [filterStatus]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (filterStatus) params.status = filterStatus;
      const { data } = await api.get('/applications/my', { params });
      setApplications(data.data);
      setStats(data.stats || {});
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (appId) => {
    if (!confirm('Withdraw this application?')) return;
    try {
      await api.put(`/applications/${appId}/withdraw`);
      toast.success('Application withdrawn');
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw');
    }
  };

  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">My Applications</h1>
        <p className="text-white/40">{total} total application{total !== 1 ? 's' : ''}</p>
      </div>

      {/* Pipeline visual */}
      <div className="glass rounded-2xl p-6">
        <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Application Pipeline</p>
        <div className="flex items-center gap-0">
          {PIPELINE.map((status, i) => {
            const count = stats[status] || 0;
            const cfg = STATUS_CONFIG[status];
            const isLast = i === PIPELINE.length - 1;
            return (
              <div key={status} className="flex items-center flex-1">
                <button
                  onClick={() => setFilterStatus(filterStatus === status ? '' : status)}
                  className={clsx(
                    'flex-1 text-center p-3 rounded-xl transition-all duration-200',
                    filterStatus === status
                      ? 'bg-brand-600/20 border border-brand-500/30'
                      : 'hover:bg-white/[0.04]'
                  )}
                >
                  <p className="text-xl font-display font-bold text-white">{count}</p>
                  <p className="text-[10px] text-white/40 mt-0.5 leading-tight">{cfg.label}</p>
                </button>
                {!isLast && <div className="w-4 h-px bg-white/10 shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={14} className="text-white/30" />
        <button
          onClick={() => setFilterStatus('')}
          className={clsx('px-3 py-1 rounded-lg text-xs font-medium transition-colors',
            !filterStatus ? 'bg-brand-600 text-white' : 'bg-white/[0.06] text-white/50 hover:text-white')}
        >All</button>
        {STATUSES.map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
            className={clsx('px-3 py-1 rounded-lg text-xs font-medium transition-colors',
              filterStatus === s ? 'bg-brand-600 text-white' : 'bg-white/[0.06] text-white/50 hover:text-white')}
          >{STATUS_CONFIG[s].label}</button>
        ))}
      </div>

      {/* Applications list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 animate-pulse">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-2/3" />
                  <div className="h-3 bg-white/05 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <FileText size={40} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-lg font-medium">
            {filterStatus ? 'No applications with this status' : 'No applications yet'}
          </p>
          <Link to="/internships" className="btn-primary mt-6">Browse Internships</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app, i) => {
            const cfg = STATUS_CONFIG[app.status] || { label: app.status, color: 'badge-blue', dot: 'bg-blue-400' };
            const isExpanded = expandedId === app._id;

            return (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl overflow-hidden"
              >
                <div
                  className="p-5 flex items-center gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : app._id)}
                >
                  {/* Company avatar */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-700 to-blue-700 flex items-center justify-center text-lg font-bold text-white shrink-0">
                    {app.internship?.company?.[0]}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{app.internship?.title}</p>
                    <div className="flex items-center gap-3 text-xs text-white/40 mt-0.5">
                      <span>{app.internship?.company}</span>
                      {app.internship?.location && (
                        <span className="flex items-center gap-1"><MapPin size={10}/> {app.internship.location}</span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar size={10}/> {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={clsx('badge', cfg.color)}>{cfg.label}</span>
                    <ChevronDown size={16} className={clsx('text-white/30 transition-transform', isExpanded && 'rotate-180')} />
                  </div>
                </div>

                {/* Expanded timeline */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-5 pb-5 border-t border-white/[0.06] pt-4 space-y-4"
                  >
                    {/* Timeline */}
                    {app.timeline?.length > 0 && (
                      <div>
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Timeline</p>
                        <div className="space-y-2">
                          {app.timeline.map((event, j) => {
                            const ecfg = STATUS_CONFIG[event.status] || {};
                            return (
                              <div key={j} className="flex items-center gap-3 text-sm">
                                <div className={clsx('w-2 h-2 rounded-full shrink-0', ecfg.dot || 'bg-white/30')} />
                                <span className="text-white/70 capitalize">{event.status?.replace(/_/g, ' ')}</span>
                                {event.note && <span className="text-white/40">— {event.note}</span>}
                                <span className="ml-auto text-xs text-white/30">
                                  {new Date(event.updatedAt).toLocaleDateString()}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Cover letter */}
                    {app.coverLetter && (
                      <div>
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Cover Letter</p>
                        <p className="text-sm text-white/50 leading-relaxed bg-white/[0.03] rounded-xl p-4">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    {!['rejected', 'accepted', 'withdrawn'].includes(app.status) && (
                      <button
                        onClick={() => handleWithdraw(app._id)}
                        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors"
                      >
                        <XCircle size={15} /> Withdraw Application
                      </button>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
