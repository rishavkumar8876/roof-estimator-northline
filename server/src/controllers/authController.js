import jwt from 'jsonwebtoken';


export async function login(req, res) {
  const { username, password } = req.body || {};

  const validUsername = process.env.ADMIN_USERNAME || 'admin';
  const validPassword = process.env.ADMIN_PASSWORD || 'roofing2026!';

  if (username !== validUsername || password !== validPassword) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = jwt.sign({ sub: username, role: 'owner' }, process.env.JWT_SECRET, {
    expiresIn: '12h',
  });

  res.json({ token, expires_in: '12h' });
}
