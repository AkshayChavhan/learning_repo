// A middleware written to be easy to unit-test: pure function of (req, res, next) + injected dependency.
export const makeAuthenticate = (verifyToken) => (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const user = scheme === 'Bearer' ? verifyToken(token) : null;
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  req.user = user;
  next();
};
