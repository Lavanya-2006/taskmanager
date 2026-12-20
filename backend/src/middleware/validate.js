const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(rules) {
  return async (req, res, next) => {
    await Promise.all(rules.map((rule) => rule.run(req)));
    const result = validationResult(req);

    if (!result.isEmpty()) {
      const details = result.array().map(({ path, msg }) => ({
        field: path,
        message: msg,
      }));
      throw new ApiError(400, 'Request validation failed.', details);
    }

    next();
  };
}

module.exports = validate;
