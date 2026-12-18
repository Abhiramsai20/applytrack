const mongoose = require('mongoose');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const { APPLICATION_STATUSES } = require('../utils/constants');

const ALLOWED_FIELDS = [
  'companyName',
  'jobRole',
  'jobType',
  'location',
  'applicationDate',
  'status',
  'jobDescription',
  'jobUrl',
  'interviewDate',
  'followUpDate',
  'notes',
];

const OPTIONAL_DATE_FIELDS = new Set(['interviewDate', 'followUpDate']);

/**
 * Escapes special regex characters so search queries cannot break RegExp parsing.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Picks only whitelisted application fields and normalizes optional empty date strings to null.
 */
const sanitizeApplicationPayload = (payload) => {
  const sanitized = {};

  for (const field of ALLOWED_FIELDS) {
    if (payload[field] !== undefined) {
      if (OPTIONAL_DATE_FIELDS.has(field) && payload[field] === '') {
        sanitized[field] = null;
      } else {
        sanitized[field] = payload[field];
      }
    }
  }

  return sanitized;
};

/**
 * Creates a new job/internship application owned by the authenticated user.
 */
const createApplication = async (userId, payload) => {
  const data = sanitizeApplicationPayload(payload);

  const application = await Application.create({
    ...data,
    user: userId,
  });

  return application;
};

/**
 * Lists applications belonging to the authenticated user with search, filters, sorting, and pagination.
 */
const getApplications = async (userId, query = {}) => {
  const {
    search = '',
    status = '',
    jobType = '',
    sort = 'newest',
    page = 1,
    limit = 10,
  } = query;

  const filter = { user: userId };

  if (search && search.trim()) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ companyName: searchRegex }, { jobRole: searchRegex }];
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (jobType && jobType !== 'All') {
    filter.jobType = jobType;
  }

  const sortOrder = sort === 'oldest' ? 1 : -1;
  const sortOption = { applicationDate: sortOrder, createdAt: sortOrder };

  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const skip = (currentPage - 1) * perPage;

  const [applications, total] = await Promise.all([
    Application.find(filter).sort(sortOption).skip(skip).limit(perPage),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage) || 1,
    },
  };
};

/**
 * Fetches a single application by ID and verifies that the requesting user owns it.
 */
const getApplicationById = async (userId, applicationId) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new ApiError(400, 'Invalid application ID');
  }

  const application = await Application.findById(applicationId);

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access this application');
  }

  return application;
};

/**
 * Updates an existing application after verifying ownership.
 */
const updateApplication = async (userId, applicationId, payload) => {
  const application = await getApplicationById(userId, applicationId);
  const updates = sanitizeApplicationPayload(payload);

  Object.assign(application, updates);
  await application.save();

  return application;
};

/**
 * Deletes an existing application after verifying ownership.
 */
const deleteApplication = async (userId, applicationId) => {
  const application = await getApplicationById(userId, applicationId);
  await application.deleteOne();
  return application;
};

/**
 * Aggregates status distribution counts and recent applications for the dashboard.
 */
const getApplicationStats = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [statusAggregation, recentApplications] = await Promise.all([
    Application.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find({ user: userObjectId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(5),
  ]);

  const byStatus = {};
  for (const statusName of APPLICATION_STATUSES) {
    byStatus[statusName] = 0;
  }

  let total = 0;
  for (const row of statusAggregation) {
    if (Object.prototype.hasOwnProperty.call(byStatus, row._id)) {
      byStatus[row._id] = row.count;
    }
    total += row.count;
  }

  return {
    total,
    applied: byStatus['Applied'],
    underReview: byStatus['Under Review'],
    interviewsScheduled: byStatus['Interview Scheduled'],
    selected: byStatus['Selected'],
    rejected: byStatus['Rejected'],
    withdrawn: byStatus['Withdrawn'],
    byStatus,
    recentApplications,
  };
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
