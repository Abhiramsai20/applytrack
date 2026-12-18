const applicationService = require('../services/applicationService');

/**
 * POST /api/applications
 */
const createApplication = async (req, res) => {
  const application = await applicationService.createApplication(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: { application },
  });
};

/**
 * GET /api/applications
 */
const getApplications = async (req, res) => {
  const result = await applicationService.getApplications(req.user._id, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
};

/**
 * GET /api/applications/stats
 */
const getApplicationStats = async (req, res) => {
  const stats = await applicationService.getApplicationStats(req.user._id);

  res.status(200).json({
    success: true,
    data: stats,
  });
};

/**
 * GET /api/applications/:id
 */
const getApplicationById = async (req, res) => {
  const application = await applicationService.getApplicationById(
    req.user._id,
    req.params.id
  );

  res.status(200).json({
    success: true,
    data: { application },
  });
};

/**
 * PUT /api/applications/:id
 */
const updateApplication = async (req, res) => {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
};

/**
 * DELETE /api/applications/:id
 */
const deleteApplication = async (req, res) => {
  await applicationService.deleteApplication(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
