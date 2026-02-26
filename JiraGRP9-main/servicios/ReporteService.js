const Database = require('../database/Database');
const db = new Database();

class ReporteService {
    /**
     * HU-14: Reporte de cantidad de tareas por estado
     */
    async obtenerMetricasPorEstado(proyectoId) {
        try {
            await db.conectar();
            const datos = await db.reportePorEstado(proyectoId);
            
            if (datos.length === 0) {
                return "Aún no hay tareas registradas en este proyecto.";
            }

            return datos; 
        } catch (error) {
            console.error("❌ Error al generar reporte:", error.message);
            throw error;
        }
    }
}

module.exports = new ReporteService();