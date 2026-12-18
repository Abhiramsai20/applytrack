const express = require('express');
const { body, param, query } = require('express-validator');
const applicationController = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { JOB_TYPES, APPLICATION_STATUSES } = require('../utils/constants');

const router = express.Router();

// All application endpoints require a valid JWT token
router.use(protect);

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid application ID'),
];

const optionalFieldsValidation = [
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('applicationDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('jobDescription')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Job description cannot exceed 5000 characters'),
  body('jobUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Job posting URL must start with http:// or https://'),
  body('interviewDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('followUpDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Follow-up date must be a valid date'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
];

const createApplicationValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('jobRole')
    .trim()
    .notEmpty()
    .withMessage('Job role is required')
    .isLength({ max: 120 })
    .withMessage('Job role cannot exceed 120 characters'),
  ...optionalFieldsValidation,
];

const updateApplicationValidation = [
  ...idParamValidation,
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('jobRole')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job role cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Job role cannot exceed 120 characters'),
  ...optionalFieldsValidation,
];

const listQueryValidation = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn([...APPLICATION_STATUSES, 'All'])
    .withMessage('Invalid status filter'),
  query('jobType')
    .optional({ values: 'falsy' })
    .isIn([...JOB_TYPES, 'All'])
    .withMessage('Invalid job type filter'),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(['newest', 'oldest'])
    .withMessage('Sort must be newest or oldest'),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

// Place /stats before /:id so "stats" is never interpreted as a MongoDB ID
router.get('/stats', applicationController.getApplicationStats);

router.post(
  '/',
  createApplicationValidation,
  validateRequest,
  applicationController.createApplication
);
router.get(
  '/',
  listQueryValidation,
  validateRequest,
  applicationController.getApplications
);
router.get(
  '/:id',
  idParamValidation,
  validateRequest,
  applicationController.getApplicationById
);
router.put(
  '/:id',
  updateApplicationValidation,
  validateRequest,
  applicationController.updateApplication
);
router.delete(
  '/:id',
  idParamValidation,
  validateRequest,
  applicationController.deleteApplication
);

module.exports = router;
