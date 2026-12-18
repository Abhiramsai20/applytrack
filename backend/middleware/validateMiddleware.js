const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Collects express-validator errors and passes a standardized 400 ApiError to errorHandler.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const formattedErrors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return next(new ApiError(400, formattedErrors[0].message, formattedErrors));
  }

  next();
};

module.exports = validateRequest;
