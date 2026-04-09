const Internship = require('../models/Internship');
const logger = require('../utils/logger');

// Smart match scoring algorithm
const calculateMatchScore = (internship, user) => {
  if (!user?.profile) return 0;
  let score = 0;
  const max = 100;

  const userSkills = (user.profile.skills || []).map((s) => s.toLowerCase());
  const internSkills = internship.skills || [];
  if (internSkills.length > 0 && userSkills.length > 0) {
    const matched = internSkills.filter((s) => userSkills.includes(s.toLowerCase()));
    score += Math.min(40, (matched.length / internSkills.length) * 40);
  }

  const prefs = user.preferences || {};
  if (prefs.roles?.some((r) => internship.title.toLowerCase().includes(r.toLowerCase()))) score += 20;
  if (prefs.industries?.includes(internship.industry)) score += 15;
  if (
    prefs.locations?.some((l) => internship.location.toLowerCase().includes(l.toLowerCase())) ||
    (prefs.remote && internship.isRemote)
  ) score += 15;
  if (prefs.minStipend && internship.stipend?.amount >= prefs.minStipend) score += 10;

  return Math.min(max, Math.round(score));
};

// @GET /api/internships
const getInternships = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      skills,
      location,
      remote,
      industry,
      minStipend,
      sort = '-createdAt',
    } = req.query;

    const query = { status: 'active' };

    if (search) {
      query.$text = { $search: search };
    }
    if (skills) {
      const skillArray = skills.split(',').map((s) => s.trim().toLowerCase());
      query.skills = { $in: skillArray };
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (remote === 'true') query.isRemote = true;
    if (industry) query.industry = industry;
    if (minStipend) query['stipend.amount'] = { $gte: Number(minStipend) };

    const skip = (Number(page) - 1) * Number(limit);
    const [internships, total] = await Promise.all([
      Internship.find(query).sort(sort).skip(skip).limit(Number(limit)).lean(),
      Internship.countDocuments(query),
    ]);

    // Apply match scores if user is authenticated
    const scored = internships.map((i) => ({
      ...i,
      matchScore: req.user ? calculateMatchScore(i, req.user) : null,
    }));

    // Sort by match score if user is logged in
    if (req.user) {
      scored.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    }

    res.json({
      success: true,
      data: scored,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @GET /api/internships/:id
const getInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id).populate(
      'postedBy', 'name profile.headline avatar'
    );

    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    // Increment view count
    internship.views += 1;
    await internship.save();

    const matchScore = req.user ? calculateMatchScore(internship.toObject(), req.user) : null;

    res.json({ success: true, data: { ...internship.toObject(), matchScore } });
  } catch (err) {
    next(err);
  }
};

// @POST /api/internships
const createInternship = async (req, res, next) => {
  try {
    const internship = await Internship.create({ ...req.body, postedBy: req.user._id });
    await logger.info('Internship created', req.user._id, { title: internship.title });
    res.status(201).json({ success: true, data: internship });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/internships/:id
const updateInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findOneAndUpdate(
      { _id: req.params.id, postedBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Not found or unauthorized' });
    }
    res.json({ success: true, data: internship });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/internships/:id
const deleteInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findOneAndDelete({
      _id: req.params.id,
      postedBy: req.user._id,
    });
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Not found or unauthorized' });
    }
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @GET /api/internships/matches - personalized matches
const getMatches = async (req, res, next) => {
  try {
    const user = req.user;
    const internships = await Internship.find({ status: 'active' }).lean();

    const scored = internships
      .map((i) => ({ ...i, matchScore: calculateMatchScore(i, user) }))
      .filter((i) => i.matchScore > 20)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 20);

    res.json({ success: true, data: scored, count: scored.length });
  } catch (err) {
    next(err);
  }
};

// @GET /api/internships/roadmap - career roadmap
const getRoadmap = async (req, res, next) => {
  try {
    const { targetRole } = req.query;
    const user = req.user;

    // Skill gap analysis
    const allInternships = await Internship.find({ status: 'active' }).lean();
    const relevantInternships = targetRole
      ? allInternships.filter((i) =>
          i.title.toLowerCase().includes(targetRole.toLowerCase()) ||
          i.skills.some((s) => s.toLowerCase().includes(targetRole.toLowerCase()))
        )
      : allInternships.slice(0, 50);

    const requiredSkills = {};
    relevantInternships.forEach((i) => {
      i.skills.forEach((s) => {
        requiredSkills[s] = (requiredSkills[s] || 0) + 1;
      });
    });

    const topSkills = Object.entries(requiredSkills)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([skill, count]) => ({ skill, demand: count }));

    const userSkills = (user.profile?.skills || []).map((s) => s.toLowerCase());
    const roadmap = topSkills.map((item) => ({
      ...item,
      hasSkill: userSkills.includes(item.skill.toLowerCase()),
      priority: item.demand > 5 ? 'high' : item.demand > 2 ? 'medium' : 'low',
    }));

    const steps = [
      {
        phase: 1,
        title: 'Foundation Skills',
        description: 'Master the core skills required',
        skills: roadmap.filter((r) => r.priority === 'high' && !r.hasSkill).slice(0, 3),
        duration: '1-2 months',
      },
      {
        phase: 2,
        title: 'Build Portfolio',
        description: 'Apply skills through projects',
        skills: roadmap.filter((r) => r.priority === 'medium' && !r.hasSkill).slice(0, 3),
        duration: '2-3 months',
      },
      {
        phase: 3,
        title: 'Target Applications',
        description: 'Apply to matching internships',
        skills: roadmap.filter((r) => r.hasSkill).slice(0, 4),
        duration: '1 month',
      },
    ];

    res.json({
      success: true,
      data: {
        targetRole: targetRole || 'General',
        totalOpportunities: relevantInternships.length,
        skillsAnalysis: roadmap,
        roadmapSteps: steps,
        readinessScore: Math.round(
          (userSkills.filter((s) => topSkills.some((t) => t.skill.toLowerCase() === s)).length /
            Math.min(topSkills.length, 10)) *
            100
        ),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInternships,
  getInternship,
  createInternship,
  updateInternship,
  deleteInternship,
  getMatches,
  getRoadmap,
};
