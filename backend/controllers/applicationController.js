const Application = require('../models/Application');
const Internship = require('../models/Internship');
const emailService = require('../utils/email');
const logger = require('../utils/logger');

// @POST /api/applications
const applyToInternship = async (req, res, next) => {
  try {
    const { internshipId, coverLetter } = req.body;

    const internship = await Internship.findOne({ _id: internshipId, status: 'active' });
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found or closed' });
    }

    const existing = await Application.findOne({ applicant: req.user._id, internship: internshipId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Already applied' });
    }

    if (!req.user.resume?.url) {
      return res.status(400).json({ success: false, message: 'Please upload your resume first' });
    }

    const application = await Application.create({
      applicant: req.user._id,
      internship: internshipId,
      coverLetter,
      resumeUrl: req.user.resume.url,
      resumeFilename: req.user.resume.filename,
      timeline: [{ status: 'submitted', note: 'Application submitted', updatedBy: req.user._id }],
    });

    // Increment application count
    await Internship.findByIdAndUpdate(internshipId, { $inc: { applicationCount: 1 } });

    // Notify applicant
    const tmpl = emailService.templates.applicationStatus(
      req.user.name, internship.company, internship.title, 'Submitted'
    );
    await emailService.send({ to: req.user.email, ...tmpl });

    await logger.info('Application submitted', req.user._id, {
      internshipId,
      company: internship.company,
    });

    const populated = await application.populate('internship', 'title company location');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @GET /api/applications/my
const getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { applicant: req.user._id };
    if (status) query.status = status;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('internship', 'title company location stipend isRemote companyLogo')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Application.countDocuments(query),
    ]);

    // Stats summary
    const stats = await Application.aggregate([
      { $match: { applicant: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: applications,
      stats: stats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/applications/:id/status  (employer)
const updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const application = await Application.findById(req.params.id).populate(
      'internship applicant'
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const oldStatus = application.status;
    application.status = status;
    application.timeline.push({ status, note, updatedBy: req.user._id });
    await application.save();

    // Email applicant about status change
    if (oldStatus !== status) {
      const tmpl = emailService.templates.applicationStatus(
        application.applicant.name,
        application.internship.company,
        application.internship.title,
        status.replace(/_/g, ' ')
      );
      await emailService.send({ to: application.applicant.email, ...tmpl });
    }

    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/applications/:id/withdraw
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, applicant: req.user._id, status: { $nin: ['accepted', 'rejected'] } },
      {
        status: 'withdrawn',
        $push: { timeline: { status: 'withdrawn', note: 'Withdrawn by applicant', updatedBy: req.user._id } },
      },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Cannot withdraw this application' });
    }

    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

module.exports = { applyToInternship, getMyApplications, updateStatus, withdrawApplication };
