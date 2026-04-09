import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Search, CheckCircle, XCircle, ArrowRight, Target } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

const PRIORITY_CONFIG = {
  high:   { label: 'High Priority', color: 'badge-red',    bar: 'bg-red-500' },
  medium: { label: 'Medium',        color: 'badge-amber',  bar: 'bg-amber-500' },
  low:    { label: 'Low',           color: 'badge-blue',   bar: 'bg-blue-500' },
};

export default function RoadmapPage() {
  const { user } = useAuth();
  const [targetRole, setTargetRole] = useState('');
  const [roadmap, setRoadmap]       = useState(null);
  const [loading, setLoading]       = useState(false);

  const fetchRoadmap = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/internships/roadmap', {
        params: targetRole ? { targetRole } : {},
      });
      setRoadmap(data.data);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1 flex items-center gap-3">
          <TrendingUp size={28} className="text-brand-400" /> Career Roadmap
        </h1>
        <p className="text-white/40">Analyze skill gaps and plan your path to the perfect internship.</p>
      </div>

      {/* Search */}
      <div className="glass rounded-2xl p-6">
        <form onSubmit={fetchRoadmap} className="flex gap-3">
          <div className="relative flex-1">
            <Target size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)}
              placeholder="e.g. Frontend Developer, Data Scientist, UX Designer…"
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-6" disabled={loading}>
            {loading ? 'Analyzing…' : <><Search size={16}/> Analyze</>}
          </button>
        </form>
        <p className="text-xs text-white/30 mt-3">
          Leave blank to analyze all available internships.
        </p>
      </div>

      {/* Results */}
      {roadmap && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Summary */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: 'Readiness Score', value: `${roadmap.readinessScore}%`, sub: 'profile fit', color: 'from-brand-600 to-violet-600' },
              { label: 'Opportunities', value: roadmap.totalOpportunities, sub: 'matching internships', color: 'from-blue-600 to-cyan-600' },
              { label: 'Skills to Build', value: roadmap.skillsAnalysis.filter(s => !s.hasSkill && s.priority === 'high').length, sub: 'high priority gaps', color: 'from-red-600 to-orange-600' },
            ].map(({ label, value, sub, color }) => (
              <div key={label} className="glass rounded-2xl p-5 text-center">
                <div className={`text-3xl font-display font-bold bg-gradient-to-br ${color} bg-clip-text text-transparent`}>
                  {value}
                </div>
                <p className="text-sm font-medium text-white mt-1">{label}</p>
                <p className="text-xs text-white/40">{sub}</p>
              </div>
            ))}
          </div>

          {/* Readiness bar */}
          <div className="glass rounded-2xl p-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-white">Profile Readiness</h2>
              <span className="text-brand-400 font-display font-bold">{roadmap.readinessScore}%</span>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${roadmap.readinessScore}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-brand-600 to-blue-500 rounded-full"
              />
            </div>
            <p className="text-xs text-white/40 mt-2">
              Based on {roadmap.totalOpportunities} internship listings for "{roadmap.targetRole}"
            </p>
          </div>

          {/* Roadmap Steps */}
          <div>
            <h2 className="section-title mb-4">Your Action Plan</h2>
            <div className="space-y-4">
              {roadmap.roadmapSteps.map((step) => (
                <motion.div
                  key={step.phase}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: step.phase * 0.1 }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {step.phase}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-white">{step.title}</h3>
                        <span className="text-xs text-white/40 flex items-center gap-1">
                          ⏱ {step.duration}
                        </span>
                      </div>
                      <p className="text-sm text-white/50 mb-4">{step.description}</p>
                      {step.skills?.length > 0 && (
                        <div className="space-y-2">
                          {step.skills.map(({ skill, demand, hasSkill, priority }) => {
                            const pcfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.low;
                            return (
                              <div key={skill} className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl">
                                {hasSkill
                                  ? <CheckCircle size={16} className="text-emerald-400 shrink-0" />
                                  : <XCircle size={16} className="text-red-400/60 shrink-0" />
                                }
                                <span className={clsx('text-sm', hasSkill ? 'text-white' : 'text-white/70')}>{skill}</span>
                                <span className={clsx('badge ml-auto', pcfg.color)}>{pcfg.label}</span>
                                <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                  <div
                                    style={{ width: `${Math.min(100, (demand / 10) * 100)}%` }}
                                    className={clsx('h-full rounded-full', pcfg.bar)}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Skills matrix */}
          <div className="glass rounded-2xl p-6">
            <h2 className="section-title mb-4">Market Skill Demand</h2>
            <div className="space-y-2.5">
              {roadmap.skillsAnalysis.slice(0, 12).map(({ skill, demand, hasSkill, priority }) => {
                const maxDemand = roadmap.skillsAnalysis[0]?.demand || 1;
                const pct = Math.round((demand / maxDemand) * 100);
                const pcfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.low;
                return (
                  <div key={skill} className="flex items-center gap-3">
                    {hasSkill
                      ? <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                      : <div className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0" />
                    }
                    <span className={clsx('text-sm w-32 shrink-0 truncate', hasSkill ? 'text-white' : 'text-white/60')}>
                      {skill}
                    </span>
                    <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className={clsx('h-full rounded-full', hasSkill ? 'bg-emerald-500' : pcfg.bar)}
                      />
                    </div>
                    <span className="text-xs text-white/30 w-12 text-right shrink-0">{demand} jobs</span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {!roadmap && !loading && (
        <div className="glass rounded-2xl p-20 text-center">
          <TrendingUp size={40} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/50 font-medium">Enter a target role to generate your roadmap</p>
          <p className="text-white/30 text-sm mt-1">
            We'll analyze thousands of internship listings to show you what skills to build
          </p>
        </div>
      )}
    </div>
  );
}
