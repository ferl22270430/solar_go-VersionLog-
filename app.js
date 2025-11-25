const express = require('express');
const mysql = require('mysql');
const myConnection = require('express-myconnection');
const path = require('path');
const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(myConnection(mysql, {
	host: 'localhost',
	user: 'root',
	password: '', // Cambia si tienes contraseña
	port: 3306,
	database: 'solar_go'
}));

// Session middleware
app.use(session({
	secret: 'solar_go_secret_2025',
	resave: false,
	saveUninitialized: false,
	cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// Servir login.html y styles.css
app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, 'login.html'));
});
app.get('/styles.css', (req, res) => {
	res.sendFile(path.join(__dirname, 'styles.css'));
});

// Registro de cliente
app.post('/register', (req, res) => {
	const { nombre, email, pass } = req.body;
	console.log('/register payload:', { nombre, email });
	if (!nombre || !email || !pass) {
		console.warn('Register: datos incompletos', req.body);
		return res.status(400).json({ ok: false, message: 'Todos los campos son obligatorios.' });
	}
	req.getConnection((err, conn) => {
		if (err) {
			console.error('Register: error getConnection', err);
			return res.status(500).json({ ok: false, message: 'Error de conexión.' });
		}
			// Verificar si el email ya existe
		conn.query('SELECT id FROM cliente WHERE email = ?', [email], (err, results) => {
			if (err) {
				console.error('Register: error SELECT', err);
				return res.status(500).json({ ok: false, message: 'Error en la consulta.' });
			}
			if (results.length > 0) {
				console.log('Register: correo ya registrado', email);
				return res.status(409).json({ ok: false, message: 'El correo ya está registrado.' });
			}
			// Encriptar contraseña
			const pass_hash = bcrypt.hashSync(pass, 10);
			// Guardar cliente
			conn.query('INSERT INTO cliente (nombre, email, pass_hash) VALUES (?, ?, ?)', [nombre, email, pass_hash], (err, result) => {
				if (err) {
					console.error('Register: error INSERT', err);
					return res.status(500).json({ ok: false, message: 'Error al registrar cliente.' });
				}
				console.log('Register: insert ok, id=', result.insertId);
				res.json({ ok: true, message: 'Registro exitoso. Ahora puedes iniciar sesión.' });
			});
		});
	});
});

// Login de cliente
app.post('/login', (req, res) => {
	const { email, pass } = req.body;
	if (!email || !pass) {
		return res.status(400).json({ ok: false, message: 'Correo y contraseña requeridos.' });
	}
	req.getConnection((err, conn) => {
		if (err) return res.status(500).json({ ok: false, message: 'Error de conexión.' });
		conn.query('SELECT id, nombre, email, pass_hash FROM cliente WHERE email = ?', [email], (err, results) => {
			if (err) return res.status(500).json({ ok: false, message: 'Error en la consulta.' });
			if (results.length === 0) return res.status(401).json({ ok: false, message: 'Credenciales incorrectas.' });
			const user = results[0];
			if (!bcrypt.compareSync(pass, user.pass_hash)) {
				return res.status(401).json({ ok: false, message: 'Credenciales incorrectas.' });
			}
			// Crear sesión
			req.session.user = { id: user.id, nombre: user.nombre, email: user.email };
			res.json({ ok: true, message: `Bienvenido, ${user.nombre}!` });
		});
	});
});

// Obtener usuario logueado
app.get('/me', (req, res) => {
	if (req.session && req.session.user) {
		return res.json({ ok: true, user: req.session.user });
	}
	res.json({ ok: false, user: null });
});

// Logout
app.post('/logout', (req, res) => {
	req.session.destroy(err => {
		if (err) return res.status(500).json({ ok: false, message: 'Error al cerrar sesión.' });
		res.json({ ok: true, message: 'Sesión cerrada.' });
	});
});

// Endpoint de diagnóstico: intenta insertar un cliente de prueba
app.get('/debug/insert-sample', (req, res) => {
	const nombre = 'debug_user';
	const email = `debug_${Date.now()}@local.test`;
	const pass_hash = bcrypt.hashSync('debugpass', 8);
	req.getConnection((err, conn) => {
		if (err) {
			console.error('DEBUG: getConnection error', err);
			return res.status(500).json({ ok: false, message: 'Error de conexión', err: err.message });
		}
		conn.query('INSERT INTO cliente (nombre, email, pass_hash) VALUES (?, ?, ?)', [nombre, email, pass_hash], (err, result) => {
			if (err) {
				console.error('DEBUG: INSERT error', err);
				return res.status(500).json({ ok: false, message: 'Error INSERT', err: err.message });
			}
			console.log('DEBUG: INSERT OK id=', result.insertId);
			res.json({ ok: true, message: 'INSERT OK', id: result.insertId, email });
		});
	});
});

app.listen(8080, () => {
	console.log('Servidor iniciado en http://localhost:8080');
});