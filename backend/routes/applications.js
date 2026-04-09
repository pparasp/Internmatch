const express = require('express');
const router = express.Router();
const {
  applyToInternship,
  getMyApplications,
  updateStatus,
  withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('student'), applyToInternship);
router.get('/my', protect, authorize('student'), getMyApplications);
router.put('/:id/status', protect, authorize('employer', 'admin'), updateStatus);
router.put('/:id/withdraw', protect, authorize('student'), withdrawApplication);

module.exports = router;
