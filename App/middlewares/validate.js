const C = require('../constants/httpCodes');

function validate(schema, property = "body") {
  return (req, res, next) => {
    const data = req[property];

    const { error } = schema.validate(data, { abortEarly: false });
    if (error) {
      const messages = error.details.map(d => d.message);
      const err = new Error(messages.join(', '));
      err.statusCode = C.BAD_REQUEST;
      return next(err);
    }

    next();
  };
}

module.exports = { validate };
