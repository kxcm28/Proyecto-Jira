class IssueDetalleView {
    renderizar(issue) {
        console.log("\n============================================");
        console.log(`   DETALLE DEL ISSUE: #${issue.id}          `);
        console.log("============================================");
        console.log(`📌 TÍTULO:      ${issue.titulo}`);
        console.log(`🌿 TIPO:        ${issue.tipo}`);
        console.log(`📊 ESTADO:      [ ${issue.estado.toUpperCase()} ]`);
        console.log(`🔥 PRIORIDAD:   ${issue.prioridad}`);
        console.log(`👤 RESPONSABLE: ID #${issue.usuario_id || 'Sin asignar'}`);
        console.log(`📝 DESCRIPCIÓN: ${issue.descripcion || 'Sin descripción'}`);
        console.log("--------------------------------------------");

        //(Comentarios)
        console.log("💬 COMENTARIOS:");
        if (!issue.comentarios || issue.comentarios.length === 0) {
            console.log("   (No hay comentarios aún)");
        } else {
            issue.comentarios.forEach(com => {
                console.log(`   • [${com.fecha}] Usuario #${com.usuario_id}:`);
                console.log(`     > ${com.texto}`);
            });
        }
        
        console.log("============================================\n");
    }

    //Reporte de metricas renderizado
    
    renderizarReporte(metricas) {
        console.log("\n📊 REPORTE DE ESTADOS DEL PROYECTO");
        console.log("--------------------------------------------");
        if (typeof metricas === 'string') {
            console.log(metricas);
        } else {
            metricas.forEach(m => {
                console.log(`📍 ${m.estado.padEnd(15)} : ${m.total} tareas`);
            });
        }
        console.log("--------------------------------------------\n");
    }
}

module.exports = new IssueDetalleView();