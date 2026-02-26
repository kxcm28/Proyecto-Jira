// En tu index.js, agrega al menú principal:

class MiniJiraCLI {
    constructor() {
        this.db = new Database();
        this.proyectoActivo = null;  // ← Nuevo: proyecto seleccionado
    }

    mostrarMenu() {
        console.log('\n' + '═'.repeat(50));
        
        // Mostrar proyecto activo si existe
        if (this.proyectoActivo) {
            console.log(`🟢 PROYECTO ACTIVO: [${this.proyectoActivo.clave}] ${this.proyectoActivo.nombre}`);
            console.log('═'.repeat(50));
        }
        
        console.log('1. 📁 Crear proyecto');
        console.log('2. 📋 Listar proyectos');
        console.log('3. 🎯 Seleccionar proyecto activo');
        console.log('4. 📌 Gestionar issues (requiere proyecto activo)');
        console.log('5. 🏃 Gestionar sprints (requiere proyecto activo)');
        console.log('6. 📊 Ver Kanban (requiere proyecto activo)');
        console.log('7. 🚪 Salir');
        console.log('═'.repeat(50));
    }

}