const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser'); 
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();

// Middlewares
// Configura CORS para permitir peticiones desde el frontend, con credentials: true para enviar cookies cross-origin
app.use(cors({
  origin: 'http://localhost:5173', // Origen específico del frontend para seguridad
  credentials: true // Permite envío de cookies y headers de autenticación
}));
app.use(express.json()); // Parsea JSON en el body de las peticiones
app.use(cookieParser()); // Middleware para leer cookies de las peticiones, esencial para autenticación basada en cookies

// Rutas
app.use('/api/auth', authRoutes); // Monta las rutas de autenticación

// Ruta protegida de ejemplo, usa middleware para verificar token en cookies
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ 
    message: 'Acceso concedido a contenido protegido',
    user: req.user,
    timestamp: new Date().toISOString()
  });
});

// Middleware de autenticación: lee token desde cookies para mayor seguridad contra XSS
function authenticateToken(req, res, next) {
  const token = req.cookies.token; // Busca token en cookies, no en headers

  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado (cookie faltante)' });
  }

  const jwt = require('jsonwebtoken');
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    req.user = user; // Adjunta datos del usuario a la request
    next();
  });
}

// Ruta de bienvenida: muestra endpoints disponibles para testing
app.get('/', (req, res) => {
  res.json({ 
    message: '🔐 API de Autenticación con Cookies',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/me (usa cookies)',
      protected: 'GET /api/protected (usa cookies)'
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});