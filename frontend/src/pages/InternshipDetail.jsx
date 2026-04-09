import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin, DollarSign, Clock, Users, Wifi, Calendar,
  ArrowLeft, Send, Briefcase, CheckCircle,
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function InternshipDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob]               = useState(null);
  const [loading, setLoading]       = useState(true);
  const [applying, setApplying]     = useState(false);
  const [applied, setApplied]       = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/internships/${id}`);
        setJob(data.data);
      } catch {
        toast.error('Internship not found');
        navigate('/internships');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!user.resume?.url) {
      toast.error('Please upload your resume first');
      return navigate('/profile');
    }
    setApplying(true);
    try {
      await api.post('/applications', { internshipId: id, coverLetter });
      setApplied(true);
      setShowApplyForm(false);
      toast.success('Application submitted! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto animate-pulse space-y-6">
      <div className="h-8 bg-white/10 rounded w-48" />
      <div className="glass rounded-2xl p-8 space-y-4">
        <div className="h-8 bg-white/10 rounded w-2/3" />
        <div className="h-4 bg-white/05 rounded w-1/3" />
        <div className="h-32 bg-white/05 rounded" />
      </div>
    </div>
  );

  if (!job) return null;

  const matchColor =
    job.matchScore >= 70 ? 'text-emerald-400' :
    job.matchScore >= 40 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="btn-ghost text-sm">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Hero card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-8">
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center text-2xl font-bold text-white shrink-0">
            {job.company?.[0]}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">{job.title}</h1>
                <p className="text-white/60 mt-1">{job.company}</p>
              </div>
              {job.matchScore != null && (
                <div className="text-right">
                  <p className={clsx('text-2xl font-display font-bold', matchColor)}>{job.matchScore}%</p>
                  <p className="text-xs text-white/40">match score</p>
                </div>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 mt-5 text-sm text-white/50">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} /> {job.isRemote ? '🌍 Remote' : job.location}
              </span>
              {job.stipend?.isPaid && job.stipend?.amount && (
                <span className="flex items-center gap-1.5">
                  <DollarSign size={14} /> ${job.stipend.amount}/{job.stipend.period || 'mo'}
                </span>
              )}
              {job.duration?.value && (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} /> {job.duration.value} {job.duration.unit}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Users size={14} /> {job.openings} opening{job.openings !== 1 ? 's' : ''}
              </span>
              {job.deadline && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} /> Deadline: {new Date(job.deadline).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* Skills */}
            <div className="flex flex-wrap gap-2 mt-4">
              {job.skills?.map(s => (
                <span key={s} className="badge-purple">{s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Apply button */}
        <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-wrap gap-3">
          {applied ? (
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle size={18} /> Applied successfully
            </div>
          ) : showApplyForm ? null : (
            user ? (
              <button onClick={() => setShowApplyForm(true)} className="btn-primary px-8 py-3">
                <Send size={16} /> Apply Now
              </button>
            ) : (
              <button onClick={() => navigate('/login')} className="btn-primary px-8 py-3">
                Sign in to Apply
              </button>
            )
          )}
        </div>

        {/* Apply Form */}
        {showApplyForm && !applied && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleApply}
            className="mt-6 pt-6 border-t border-white/[0.06] space-y-4"
          >
            <h3 className="font-semibold text-white">Your Application</h3>
            {user?.resume?.filename && (
              <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                <CheckCircle size={16} /> Resume: {user.resume.filename}
              </div>
            )}
            <div>
              <label className="text-sm text-white/60 block mb-2">Cover Letter (optional)</label>
              <textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Tell them why you're a great fit…"
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={applying}>
                {applying ? 'Submitting…' : <><Send size={15} /> Submit Application</>}
              </button>
              <button type="button" onClick={() => setShowApplyForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </motion.div>

      {/* Description */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-8 space-y-6">
        <Section title="About the Role">
          <p className="text-white/60 leading-relaxed whitespace-pre-wrap">{job.description}</p>
        </Section>

        {job.responsibilities?.length > 0 && (
          <Section title="Responsibilities">
            <ul className="space-y-2">
              {job.responsibilities.map((r, i) => (
                <li key={i} className="flex gap-2 text-white/60 text-sm">
                  <span className="text-brand-400 shrink-0 mt-0.5">▸</span> {r}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {job.requirements?.length > 0 && (
          <Section title="Requirements">
            <ul className="space-y-2">
              {job.requirements.map((r, i) => (
                <li key={i} className="flex gap-2 text-white/60 text-sm">
                  <span className="text-brand-400 shrink-0 mt-0.5">▸</span> {r}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {job.niceToHave?.length > 0 && (
          <Section title="Nice to Have">
            <ul className="space-y-2">
              {job.niceToHave.map((r, i) => (
                <li key={i} className="flex gap-2 text-white/50 text-sm">
                  <span className="text-blue-400 shrink-0 mt-0.5">◦</span> {r}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </motion.div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="font-display font-semibold text-white mb-3 pb-2 border-b border-white/[0.06]">{title}</h2>
      {children}
    </div>
  );
}
