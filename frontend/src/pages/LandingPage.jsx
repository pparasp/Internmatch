import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Sparkles, Target, TrendingUp, Shield } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'AI-Powered Matching',
    desc: 'Our algorithm scores every opportunity against your unique skill profile in real time.',
    color: 'from-brand-600 to-violet-600',
  },
  {
    icon: Target,
    title: 'Smart Applications',
    desc: 'Track every application with a real-time pipeline — from submitted to offer.',
    color: 'from-blue-600 to-cyan-600',
  },
  {
    icon: TrendingUp,
    title: 'Career Roadmap',
    desc: 'See exactly which skills to build and in what order to land your dream internship.',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    icon: Shield,
    title: 'Resume Intelligence',
    desc: 'Upload your resume once. We parse and match your skills automatically.',
    color: 'from-amber-600 to-orange-600',
  },
];

const stats = [
  { value: '12,000+', label: 'Internships Listed' },
  { value: '94%',     label: 'Match Accuracy' },
  { value: '3,800+',  label: 'Students Placed' },
  { value: '500+',    label: 'Partner Companies' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-900 overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-brand-700/20 rounded-full blur-[100px]" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-blue-700/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-violet-700/15 rounded-full blur-[100px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-16 h-20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center shadow-glow-sm">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">InternMatch</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/internships" className="btn-ghost text-sm hidden sm:flex">Browse</Link>
          <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-600/15 border border-brand-500/20 text-brand-300 text-sm font-medium mb-8"
        >
          <Sparkles size={14} />
          AI-powered internship matching is here
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.1] max-w-4xl mb-6"
        >
          Find internships that{' '}
          <span className="text-gradient">actually match</span>{' '}
          your skills
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-white/50 text-lg max-w-2xl mb-10 leading-relaxed"
        >
          Stop applying blindly. InternMatch analyzes your profile and surfaces
          only the opportunities where you have a real chance — ranked by fit.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link to="/register" className="btn-primary px-8 py-3.5 text-base group">
            Start Matching Free
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/internships" className="btn-secondary px-8 py-3.5 text-base">
            Browse Internships
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 w-full max-w-3xl"
        >
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="font-display text-2xl sm:text-3xl font-bold text-gradient">{value}</span>
              <span className="text-xs text-white/40 text-center">{label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 lg:px-16 pb-24">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything you need to land the internship
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              From discovery to offer, InternMatch has every stage of your internship journey covered.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass glass-hover rounded-2xl p-6 group"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 pb-24">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-10 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-mesh-gradient opacity-30" />
            <div className="relative z-10">
              <h2 className="font-display text-3xl font-bold text-white mb-4">
                Ready to launch your career?
              </h2>
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Join thousands of students who found their dream internship through smart matching.
              </p>
              <Link to="/register" className="btn-primary px-10 py-3.5 text-base group">
                Create Free Account
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] px-6 lg:px-16 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center">
            <Zap size={13} className="text-white" />
          </div>
          <span className="font-display font-bold text-white/70">InternMatch</span>
        </div>
        <p className="text-white/30 text-sm">© {new Date().getFullYear()} InternMatch. Local-first, cloud-ready.</p>
      </footer>
    </div>
  );
}
