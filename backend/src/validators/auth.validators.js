const { body } = require('express-validator');

const registerRules = [
  body('email')
    .isString()
    .withMessage('Email must be a string.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('A valid email address is required.')
    .bail()
    .isLength({ max: 254 })
    .withMessage('Email must be 254 characters or fewer.'),
  body('password')
    .isString()
    .withMessage('Password must be a string.')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters.')
    .bail()
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must be 72 UTF-8 bytes or fewer.'),
];

const loginRules = [
  body('email')
    .isString()
    .withMessage('Email must be a string.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('A valid email address is required.'),
  body('password')
    .isString()
    .withMessage('Password must be a string.')
    .bail()
    .notEmpty()
    .withMessage('Password is required.')
    .bail()
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must be 72 UTF-8 bytes or fewer.'),
];

module.exports = {
  loginRules,
  registerRules,
};
