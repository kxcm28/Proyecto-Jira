// Importamocion de la BD
const Database = require('../database/Database')
const db = new Database();

class ComentarioService {
    /**
     * HU-13: Agregar un comentario a un Issue
     * @param {number} issueId - ID del issue al que se comenta
     * @param {number} usuarioId - ID del usuario que comenta
     * @param {string} texto - Contenido del comentario
     */
    async agregarComentario(issueId, usuarioId, texto) {
        // Regla de negocio: Validar que el texto no sea solo espacios o esté vacío
        if (!texto || texto.trim().length === 0) {
            throw new Error("❌ Error: El comentario no puede estar vacío.");
        }

        try {
            await db.conectar();
            await db.guardarComentario(issueId, usuarioId, texto.trim());
            
            console.log("✅ Comentario agregado con éxito.");
        } catch (error) {
            console.error("❌ Error al guardar el comentario:", error.message);
            throw error;
        }
    }

    /**
     * HU-13: Listar todos los comentarios de un Issue
     */
    async listarComentarios(issueId) {
        try {
            await db.conectar();
            // Usamos el método de Database.js para traer los datos
            const issueCompleto = await db.obtenerDetalleIssue(issueId);
            return issueCompleto.comentarios;
        } catch (error) {
            console.error("❌ Error al obtener comentarios:", error.message);
            return [];
        }
    }
}

module.exports = new ComentarioService();