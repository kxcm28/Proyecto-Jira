const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const Proyecto = require('../models/proyecto');
const Usuario = require('../models/Usuario');

class Database {
    constructor() {
        this.dbPath = path.join(__dirname, 'jira.db');
        this.db = null;
    }

    async conectar() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, async (err) => {
                if (err) {
                    console.error('❌ Error conectando a BD:', err.message);
                    reject(err);
                } else {
                    console.log('✅ Conectado a SQLite');
                    try {
                        await this.crearTablas();
                        await this.inicializarUsuarioAdmin();
                        resolve();
                    } catch (error) {
                        reject(error);
                    }
                }
            });
        });
    }

    // MODIFICADO: crear tablas
    async crearTablas() {
        const createProyectos = `
            CREATE TABLE IF NOT EXISTS proyectos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                clave TEXT UNIQUE NOT NULL,
                nombre TEXT NOT NULL,
                descripcion TEXT,
                fechaCreacion TEXT NOT NULL,
                activo INTEGER DEFAULT 1
            )
        `;

        const createUsuarios = `
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                rol TEXT NOT NULL,
                fechaCreacion TEXT NOT NULL,
                activo INTEGER DEFAULT 1
            )
        `;

        // Tabla para Issues (HU-05)
        const createIssues = `
            CREATE TABLE IF NOT EXISTS issues (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                proyecto_id INTEGER NOT NULL,
                tipo TEXT NOT NULL,
                titulo TEXT NOT NULL,
                descripcion TEXT,
                prioridad TEXT NOT NULL,
                estado TEXT DEFAULT 'Backlog',
                responsable_id INTEGER,
                estimacion INTEGER,
                fechaCreacion TEXT NOT NULL,
                FOREIGN KEY (proyecto_id) REFERENCES proyectos(id)
            )
        `;

        // Tabla para Comentarios (HU-13)
        const createComentarios = `
            CREATE TABLE IF NOT EXISTS comentarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                usuario_id INTEGER NOT NULL,
                texto TEXT NOT NULL,
                fecha TEXT NOT NULL,
                FOREIGN KEY (issue_id) REFERENCES issues(id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
            )
        `;

        // NUEVA: Tabla para Bitácora (HU-05)
        const createBitacora = `
            CREATE TABLE IF NOT EXISTS bitacora (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                usuario_id INTEGER NOT NULL,
                accion TEXT NOT NULL,
                fecha TEXT NOT NULL,
                FOREIGN KEY (issue_id) REFERENCES issues(id)
            )
        `;

        await this.runQuery(createProyectos);
        await this.runQuery(createUsuarios);
        await this.runQuery(createIssues);
        await this.runQuery(createComentarios);
        await this.runQuery(createBitacora);
        
        console.log('✅ Todas las tablas del sistema están listas');
    }

    // ---------- MÉTODOS AUXILIARES ----------
    runQuery(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve(this);
            });
        });
    }

    getQuery(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    allQuery(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    // ---------- MÉTODOS PARA USUARIOS ----------
    async inicializarUsuarioAdmin() {
        const usuarios = await this.listarUsuarios();
        if (usuarios.length === 0) {
            const admin = new Usuario('Administrador', 'admin@jira.local', 'Admin');
            await this.guardarUsuario(admin);
            console.log('👑 Usuario admin por defecto creado: admin@jira.local');
        }
    }

    guardarUsuario(usuario) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO usuarios (nombre, email, rol, fechaCreacion, activo)
                         VALUES (?, ?, ?, ?, ?)`;
            const fecha = usuario.fechaCreacion instanceof Date ? usuario.fechaCreacion.toISOString() : usuario.fechaCreacion;
            const activo = usuario.activo ? 1 : 0;
            this.db.run(sql, [usuario.nombre, usuario.email, usuario.rol, fecha, activo],
                function(err) {
                    if (err) {
                        if (err.message.includes('UNIQUE constraint failed')) {
                            reject(new Error(`El email ${usuario.email} ya existe`));
                        } else {
                            reject(err);
                        }
                    } else {
                        resolve({ id: this.lastID, message: 'Usuario guardado' });
                    }
                }
            );
        });
    }

    listarUsuarios() {
        return this.allQuery('SELECT * FROM usuarios WHERE activo = 1 ORDER BY nombre');
    }

    //Guardar comentario
    guardarComentario(issueId, usuarioId, texto) {
        const sql = `INSERT INTO comentarios (issue_id, usuario_id, texto, fecha) VALUES (?, ?, ?, ?)`;
        const fecha = new Date().toISOString();
        return this.runQuery(sql, [issueId, usuarioId, texto, fecha]);
    }

    //Ver detalle del issue con sus comentarios
    async obtenerDetalleIssue(id) {
        const issue = await this.getQuery('SELECT * FROM issues WHERE id = ?', [id]);
        if (issue) {
            issue.comentarios = await this.allQuery('SELECT * FROM comentarios WHERE issue_id = ?', [id]);
            issue.historial = await this.allQuery('SELECT * FROM bitacora WHERE issue_id = ?', [id]);
        }
        return issue;
    }

    //Reportes (Contar por estado)
    reportePorEstado(proyectoId) {
        const sql = `SELECT estado, COUNT(*) as total FROM issues WHERE proyecto_id = ? GROUP BY estado`;
        return this.allQuery(sql, [proyectoId]);
    }

    cerrar() {
        if (this.db) {
            this.db.close();
            console.log('📁 Conexión cerrada');
        }
    }
}

module.exports = Database;