export const validate = (schema, target = 'body') => (req, _res, next) => {
  try { req.validated = schema.parse(req[target]); next(); } catch (error) { next(error); }
};
