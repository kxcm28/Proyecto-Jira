const Database = require('../database/Database');
const db = new Database();

class IssueService {
    /**
     * HU-05: Obtener toda la información de un Issue
     */
    async obtenerDetalleCompleto(issueId) {
        if (!issueId) throw new Error("❌ Se requiere el ID del Issue.");

        try {
            await db.conectar();
            
            // Usamos el método que agregamos a Database.js hace un momento
            const detalle = await db.obtenerDetalleIssue(issueId);
            
            if (!detalle) {
                throw new Error(`❌ El Issue con ID ${issueId} no existe.`);
            }

            return detalle;
        } catch (error) {
            console.error("❌ Error en IssueService:", error.message);
            throw error;
        }
    }
}

module.exports = new IssueService();