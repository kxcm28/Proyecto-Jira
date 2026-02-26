const Database = require('../database/Database'); 
const ComentarioService = require('../servicios/ComentarioService');
const IssueService = require('../servicios/IssueService');
const ReporteService = require('../servicios/ReporteService');
const IssueDetalleView = require('../vistas(CLI)/IssueDetalleView');

const db = new Database();

async function ejecutarPrueba() {
    console.log("🚀 INICIANDO PRUEBA DE HU /PRUEBAS...\n");

    try {
        await db.conectar();

        // --- PREPARACIÓN: Crear un Issue de prueba ---
        console.log("🛠️ Preparando datos de prueba...");
        const sqlIssue = `INSERT OR IGNORE INTO issues (id, proyecto_id, tipo, titulo, descripcion, prioridad, estado, fechaCreacion) 
                          VALUES (1, 1, 'Tarea', 'Configurar Servidor', 'Instalar Node.js y SQLite', 'Alta', 'Backlog', '${new Date().toISOString()}')`;
        
        await db.runQuery(sqlIssue);

        // --- Agregar Comentarios ---
        console.log("\n💬 Probando HU-13: Agregando comentarios...");
        await ComentarioService.agregarComentario(1, 1, "He terminado la instalación básica.");
        console.log("✅ Comentario guardado.");

        // --- Ver Detalle del Issue ---
        console.log("\n🔍 Probando HU-05: Consultando detalle del Issue #1...");
        const detalle = await IssueService.obtenerDetalleCompleto(1);
        IssueDetalleView.renderizar(detalle);

        // --- Reporte de Métricas ---
        console.log("\n📊 Probando HU-14: Generando reporte por estados...");
        const metricas = await ReporteService.obtenerMetricasPorEstado(1);
        IssueDetalleView.renderizarReporte(metricas);

    } catch (error) {
        console.error("\n❌ Error en la prueba:", error.message);
    } finally {
        await db.cerrar();
        console.log("\n🏁 Prueba finalizada.");
    }
}

ejecutarPrueba();