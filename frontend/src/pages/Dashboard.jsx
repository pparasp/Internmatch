import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap, Briefcase, FileText, TrendingUp,
  ArrowRight, Clock, CheckCircle, AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import clsx from 'clsx';

const statusConfig = {
  submitted:           { label: 'Submitted',           color: 'badge-blue' },
  under_review:        { label: 'Under Review',        color: 'badge-amber' },
  shortlisted:         { label: 'Shortlisted',         color: 'badge-purple' },
  interview_scheduled: { label: 'Interview',           color: 'badge-purple' },
  offered:             { label: 'Offered! 🎉',         color: 'badge-green' },
  accepted:            { label: 'Accepted',            color: 'badge-green' },
  rejected:            { label: 'Rejected',            color: 'badge-red' },
  withdrawn:           { label: 'Withdrawn',           color: 'badge-red' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches]           = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats]               = useState({});
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, aRes] = await Promise.all([
          api.get('/internships/matches'),
          api.get('/applications/my?limit=5'),
        ]);
        setMatches(mRes.data.data.slice(0, 4));
        setApplications(aRes.data.data);
        setStats(aRes.data.stats || {});
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalApplications = Object.values(stats).reduce((a, b) => a + b, 0);
  const activeApplications = (stats.submitted || 0) + (stats.under_review || 0) + (stats.shortlisted || 0);
  const profileComplete = calcProfileComplete(user);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold text-white mb-1">
          Good {getTimeOfDay()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-white/40">Here's what's happening with your internship search.</p>
      </motion.div>

      {/* Profile completion banner */}
      {profileComplete < 80 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5 border border-amber-500/20 bg-amber-500/5"
        >
          <div className="flex items-center gap-4">
            <AlertCircle size={20} className="text-amber-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-white">
                Your profile is {profileComplete}% complete
              </p>
              <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileComplete}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                />
              </div>
            </div>
            <Link to="/profile" className="btn-secondary text-sm shrink-0 py-1.5 px-3">
              Complete Profile
            </Link>
          </div>
        </motion.div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Applied',    value: totalApplications,    icon: FileText,    color: 'from-brand-600 to-violet-600' },
          { label: 'Active',           value: activeApplications,   icon: Clock,       color: 'from-blue-600 to-cyan-600' },
          { label: 'Offers',           value: stats.offered || 0,   icon: CheckCircle, color: 'from-emerald-600 to-teal-600' },
          { label: 'Matches Found',    value: matches.length,       icon: Zap,         color: 'from-amber-600 to-orange-600' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="glass rounded-2xl p-5"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-2xl font-display font-bold text-white">{loading ? '—' : value}</p>
            <p className="text-xs text-white/40 mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Two-column */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Matches */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Top Matches</h2>
            <Link to="/matches" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="glass rounded-xl p-4 animate-pulse">
                  <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-white/05 rounded w-1/2" />
                </div>
              ))
            ) : matches.length === 0 ? (
              <EmptyState
                icon={Zap}
                message="No matches yet"
                action={{ label: 'Complete your profile', to: '/profile' }}
              />
            ) : (
              matches.map((internship) => (
                <Link key={internship._id} to={`/internships/${internship._id}`}>
                  <div className="glass glass-hover rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-700 to-blue-700 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {internship.company?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{internship.title}</p>
                      <p className="text-xs text-white/40">{internship.company} · {internship.location}</p>
                    </div>
                    <MatchBadge score={internship.matchScore} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </motion.div>

        {/* Recent Applications */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Applications</h2>
            <Link to="/applications" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="glass rounded-xl p-4 animate-pulse">
                  <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-white/05 rounded w-1/2" />
                </div>
              ))
            ) : applications.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                message="No applications yet"
                action={{ label: 'Browse internships', to: '/internships' }}
              />
            ) : (
              applications.map((app) => {
                const cfg = statusConfig[app.status] || { label: app.status, color: 'badge-blue' };
                return (
                  <div key={app._id} className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-surface-500 to-surface-400 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {app.internship?.company?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{app.internship?.title}</p>
                      <p className="text-xs text-white/40">{app.internship?.company}</p>
                    </div>
                    <span className={clsx('badge', cfg.color)}>{cfg.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Upload Resume', desc: 'Improve your match score', to: '/profile', icon: FileText, color: 'from-brand-600 to-violet-600' },
            { label: 'View Roadmap', desc: 'See your skill gaps', to: '/roadmap', icon: TrendingUp, color: 'from-blue-600 to-cyan-600' },
            { label: 'Browse All', desc: 'Explore all internships', to: '/internships', icon: Briefcase, color: 'from-emerald-600 to-teal-600' },
          ].map(({ label, desc, to, icon: Icon, color }) => (
            <Link key={label} to={to} className="glass glass-hover rounded-2xl p-5 flex items-center gap-4 group">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                <Icon size={20} className="text-white" />
              </div>
              <div>
                <p className="font-medium text-white text-sm">{label}</p>
                <p className="text-xs text-white/40">{desc}</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-white/20 group-hover:text-white/50 group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function MatchBadge({ score }) {
  if (score == null) return null;
  const color = score >= 70 ? 'badge-green' : score >= 40 ? 'badge-amber' : 'badge-red';
  return <span className={clsx('badge shrink-0', color)}>{score}% match</span>;
}

function EmptyState({ icon: Icon, message, action }) {
  return (
    <div className="glass rounded-xl p-8 text-center">
      <Icon size={28} className="text-white/20 mx-auto mb-3" />
      <p className="text-sm text-white/40 mb-3">{message}</p>
      <Link to={action.to} className="text-sm text-brand-400 hover:text-brand-300">{action.label}</Link>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function calcProfileComplete(user) {
  if (!user) return 0;
  let score = 20;
  if (user.profile?.bio) score += 15;
  if (user.profile?.skills?.length) score += 20;
  if (user.resume?.url) score += 25;
  if (user.profile?.education?.length) score += 10;
  if (user.profile?.location) score += 10;
  return score;
}
