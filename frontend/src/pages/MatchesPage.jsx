import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Sparkles, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { InternshipCard } from './InternshipsPage';

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/internships/matches')
      .then(r => setMatches(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1 flex items-center gap-3">
            <Zap size={28} className="text-brand-400" /> My Matches
          </h1>
          <p className="text-white/40">Internships ranked by how well they fit your profile.</p>
        </div>
        {matches.length > 0 && (
          <div className="glass rounded-xl px-4 py-2.5 text-center">
            <p className="text-xl font-display font-bold text-brand-400">{matches.length}</p>
            <p className="text-xs text-white/40">matches</p>
          </div>
        )}
      </div>

      {/* Score legend */}
      <div className="glass rounded-xl p-4 flex flex-wrap gap-4 text-xs">
        <span className="text-white/40">Match score:</span>
        <span className="badge-green">70%+ Excellent</span>
        <span className="badge-amber">40–70% Good</span>
        <span className="badge-red">&lt;40% Low</span>
        <Link to="/profile" className="ml-auto text-brand-400 hover:text-brand-300 flex items-center gap-1">
          Improve matches <ArrowRight size={12}/>
        </Link>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 animate-pulse h-52" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="glass rounded-2xl p-20 text-center">
          <Sparkles size={40} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-lg font-medium">No matches yet</p>
          <p className="text-white/30 text-sm mt-1 mb-6">
            Complete your profile with skills and preferences to get personalized matches
          </p>
          <Link to="/profile" className="btn-primary">Complete Profile</Link>
        </div>
      ) : (
        <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {matches.map((job, i) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <InternshipCard job={job} showMatch />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
