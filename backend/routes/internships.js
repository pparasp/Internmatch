const express = require('express');
const router = express.Router();
const {
  getInternships,
  getInternship,
  createInternship,
  updateInternship,
  deleteInternship,
  getMatches,
  getRoadmap,
} = require('../controllers/internshipController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.get('/matches', protect, getMatches);
router.get('/roadmap', protect, getRoadmap);
router.get('/', optionalAuth, getInternships);
router.get('/:id', optionalAuth, getInternship);
router.post('/', protect, authorize('employer', 'admin'), createInternship);
router.put('/:id', protect, authorize('employer', 'admin'), updateInternship);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteInternship);

module.exports = router;
