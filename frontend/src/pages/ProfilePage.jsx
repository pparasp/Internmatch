import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  User, Upload, Trash2, CheckCircle, Plus, X,
  Linkedin, Github, Globe, MapPin, GraduationCap, Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [saving, setSaving]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name:    user?.name || '',
    profile: {
      headline:       user?.profile?.headline || '',
      bio:            user?.profile?.bio || '',
      location:       user?.profile?.location || '',
      skills:         user?.profile?.skills || [],
      linkedin:       user?.profile?.linkedin || '',
      github:         user?.profile?.github || '',
      portfolio:      user?.profile?.portfolio || '',
      gpa:            user?.profile?.gpa || '',
      graduationYear: user?.profile?.graduationYear || '',
    },
    preferences: {
      roles:      (user?.preferences?.roles || []).join(', '),
      industries: (user?.preferences?.industries || []).join(', '),
      locations:  (user?.preferences?.locations || []).join(', '),
      remote:     user?.preferences?.remote || false,
      minStipend: user?.preferences?.minStipend || '',
    },
  });
  const [newSkill, setNewSkill] = useState('');

  const setProfile = (k, v) => setForm(p => ({ ...p, profile: { ...p.profile, [k]: v } }));
  const setPref    = (k, v) => setForm(p => ({ ...p, preferences: { ...p.preferences, [k]: v } }));

  const addSkill = () => {
    const s = newSkill.trim().toLowerCase();
    if (s && !form.profile.skills.includes(s)) {
      setProfile('skills', [...form.profile.skills, s]);
    }
    setNewSkill('');
  };

  const removeSkill = (s) => setProfile('skills', form.profile.skills.filter(x => x !== s));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        profile: { ...form.profile, gpa: form.profile.gpa || undefined },
        preferences: {
          roles:      form.preferences.roles.split(',').map(s => s.trim()).filter(Boolean),
          industries: form.preferences.industries.split(',').map(s => s.trim()).filter(Boolean),
          locations:  form.preferences.locations.split(',').map(s => s.trim()).filter(Boolean),
          remote:     form.preferences.remote,
          minStipend: form.preferences.minStipend || undefined,
        },
      };
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      toast.success('Profile saved!');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data.user);
      if (data.data.parsedSkills?.length) {
        toast.success(`Resume uploaded! Found ${data.data.parsedSkills.length} skills automatically.`);
        setProfile('skills', [...new Set([...form.profile.skills, ...data.data.parsedSkills])]);
      } else {
        toast.success('Resume uploaded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteResume = async () => {
    if (!confirm('Delete your resume?')) return;
    try {
      await api.delete('/resume');
      updateUser({ resume: {} });
      toast.success('Resume removed');
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Profile</h1>
        <p className="text-white/40">Keep your profile complete for better matches.</p>
      </div>

      {/* Resume card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Upload size={18} className="text-brand-400" /> Resume
        </h2>

        {user?.resume?.url ? (
          <div className="flex items-center gap-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <CheckCircle size={20} className="text-emerald-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">{user.resume.filename}</p>
              <p className="text-xs text-white/40">
                Uploaded {user.resume.uploadedAt ? new Date(user.resume.uploadedAt).toLocaleDateString() : ''}
              </p>
            </div>
            <button onClick={handleDeleteResume}
              className="p-2 hover:bg-red-500/20 rounded-lg text-white/40 hover:text-red-400 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/10 hover:border-brand-500/40 rounded-xl p-8 text-center cursor-pointer transition-colors group"
          >
            <Upload size={28} className="text-white/20 group-hover:text-brand-400 mx-auto mb-3 transition-colors" />
            <p className="text-sm text-white/50 group-hover:text-white/70 transition-colors">
              {uploading ? 'Uploading…' : 'Click to upload PDF or Word doc (max 5MB)'}
            </p>
          </div>
        )}

        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload}
          className="hidden" />

        {!user?.resume?.url && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="btn-primary mt-4 text-sm"
          >
            {uploading ? 'Uploading…' : <><Upload size={15} /> Upload Resume</>}
          </button>
        )}
      </motion.div>

      {/* Profile form */}
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSave}
        className="space-y-6"
      >
        {/* Basic info */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <User size={18} className="text-brand-400" /> Basic Info
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" placeholder="Your name" />
            </Field>
            <Field label="Headline">
              <input type="text" value={form.profile.headline} onChange={e => setProfile('headline', e.target.value)}
                className="input-field" placeholder="e.g. CS Student at IIT Mumbai" />
            </Field>
          </div>
          <Field label="Bio">
            <textarea rows={3} value={form.profile.bio} onChange={e => setProfile('bio', e.target.value)}
              className="input-field resize-none" placeholder="A short intro about yourself…" />
          </Field>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Location">
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" value={form.profile.location} onChange={e => setProfile('location', e.target.value)}
                  className="input-field pl-8" placeholder="Mumbai, India" />
              </div>
            </Field>
            <Field label="GPA">
              <input type="number" step="0.01" min="0" max="10" value={form.profile.gpa}
                onChange={e => setProfile('gpa', e.target.value)}
                className="input-field" placeholder="8.5" />
            </Field>
            <Field label="Graduation Year">
              <input type="number" min="2024" max="2030" value={form.profile.graduationYear}
                onChange={e => setProfile('graduationYear', e.target.value)}
                className="input-field" placeholder="2026" />
            </Field>
          </div>
        </div>

        {/* Skills */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Zap size={18} className="text-brand-400" /> Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {form.profile.skills.map(s => (
              <span key={s} className="flex items-center gap-1.5 badge-purple pr-1">
                {s}
                <button type="button" onClick={() => removeSkill(s)}
                  className="hover:text-red-400 transition-colors"><X size={11}/></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text" value={newSkill} onChange={e => setNewSkill(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              className="input-field flex-1" placeholder="Add a skill (press Enter)"
            />
            <button type="button" onClick={addSkill} className="btn-secondary px-3">
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Links */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Globe size={18} className="text-brand-400" /> Links
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="LinkedIn">
              <div className="relative">
                <Linkedin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="url" value={form.profile.linkedin} onChange={e => setProfile('linkedin', e.target.value)}
                  className="input-field pl-8" placeholder="https://linkedin.com/in/…" />
              </div>
            </Field>
            <Field label="GitHub">
              <div className="relative">
                <Github size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="url" value={form.profile.github} onChange={e => setProfile('github', e.target.value)}
                  className="input-field pl-8" placeholder="https://github.com/…" />
              </div>
            </Field>
            <Field label="Portfolio">
              <div className="relative">
                <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="url" value={form.profile.portfolio} onChange={e => setProfile('portfolio', e.target.value)}
                  className="input-field pl-8" placeholder="https://yoursite.com" />
              </div>
            </Field>
          </div>
        </div>

        {/* Preferences */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <GraduationCap size={18} className="text-brand-400" /> Match Preferences
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Target Roles (comma-separated)">
              <input type="text" value={form.preferences.roles} onChange={e => setPref('roles', e.target.value)}
                className="input-field" placeholder="Frontend, Backend, Data Science" />
            </Field>
            <Field label="Industries">
              <input type="text" value={form.preferences.industries} onChange={e => setPref('industries', e.target.value)}
                className="input-field" placeholder="Technology, Finance" />
            </Field>
            <Field label="Preferred Locations">
              <input type="text" value={form.preferences.locations} onChange={e => setPref('locations', e.target.value)}
                className="input-field" placeholder="Mumbai, Bangalore, Remote" />
            </Field>
            <Field label="Min. Stipend ($/month)">
              <input type="number" value={form.preferences.minStipend} onChange={e => setPref('minStipend', e.target.value)}
                className="input-field" placeholder="500" />
            </Field>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setPref('remote', !form.preferences.remote)}
              className={`w-11 h-6 rounded-full relative transition-colors ${form.preferences.remote ? 'bg-brand-600' : 'bg-white/10'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${form.preferences.remote ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm text-white/70">Prefer remote internships</span>
          </label>
        </div>

        <button type="submit" className="btn-primary w-full py-3" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </motion.form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-white/50 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
