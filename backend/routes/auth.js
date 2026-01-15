const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// --- REGISTRO DE USUARIO ---
// Esta ruta crea un nuevo usuario, hashea la contraseña para seguridad,
// genera un JWT y lo envía en una cookie HTTP-only para evitar acceso desde JS.
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    // ... (Mantenemos tus validaciones igual)

    const hashedPassword = await bcrypt.hash(password, 10); // Hasheo con bcrypt para proteger contraseñas
    const newUser = { id: nextId++, email, password: hashedPassword, name, role: 'user', createdAt: new Date() };
    users.push(newUser);

    // Genera JWT con info del usuario, expira en 24h
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, ...userWithoutPassword } = newUser; // Excluye contraseña de respuesta

    // Envía token en cookie segura: httpOnly evita XSS, sameSite 'lax' previene CSRF básico
    res.status(201)
      .cookie('token', token, { 
        httpOnly: true, 
        secure: false, // Cambiar a true en producción (HTTPS)
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 horas
      })
      .json({
        message: 'Usuario registrado exitosamente',
        user: userWithoutPassword
      });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// --- INICIO DE SESIÓN ---
// Verifica credenciales, genera JWT y lo envía en cookie, removiendo token del JSON para mayor seguridad.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // ... (Mantenemos tus validaciones de usuario y password igual)

    const user = users.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Genera JWT igual que en registro
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, ...userWithoutPassword } = user;

    // Envía token en cookie, no en JSON, para evitar exposición en frontend
    res.cookie('token', token, {
        httpOnly: true,
        secure: false, 
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
      })
      .json({
        message: 'Login exitoso',
        user: userWithoutPassword
      });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// --- MIDDLEWARE DE AUTENTICACIÓN ACTUALIZADO ---
// Ahora lee el token desde cookies en lugar de headers, para mayor seguridad contra XSS.
function authenticateToken(req, res, next) {
  // Lee token de cookies, más seguro que localStorage
  const token = req.cookies.token; 

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado: Cookie no encontrada' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    req.user = user; // Adjunta info del usuario a la request
    next();
  });
}

// Mantenemos las rutas /me y /users igual, pero ahora usan el nuevo middleware
router.get('/me', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

module.exports = router;