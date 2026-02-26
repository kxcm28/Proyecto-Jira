const readline = require('readline-sync');
const Proyecto = require('./models/proyecto');
const Database = require('./database/Database');
const Usuario = require('./models/Usuario');

class MiniJiraCLI {
    constructor() {
        this.db = new Database();
        this.ejecutando = true;
        this.proyectoActivo = null;
        this.usuarioActivo = null;
    }

    async iniciar() {
        console.log('\n🔷 MINI-JIRA - GESTOR DE PROYECTOS CON POO 🔷');
        
        try {
            await this.db.conectar();
            await this.login();  // <-- nuevo
            await this.menuPrincipal();
        } catch (error) {
            console.error('❌ Error al iniciar:', error.message);
        } finally {
            this.db.cerrar();
        }
    }

    async login() {
    console.log('\n🔐 INICIO DE SESIÓN');
    const usuarios = await this.db.listarUsuarios();
    
        if (usuarios.length === 0) {
            console.log('No hay usuarios. Se creará un admin por defecto.');
            // Esto ya debería haberse hecho en inicializarUsuarioAdmin, pero por seguridad:
            const admin = new Usuario('Administrador', 'admin@jira.local', 'Admin');
            await this.db.guardarUsuario(admin);
            usuarios.push({ id: 1, nombre: 'Administrador', email: 'admin@jira.local', rol: 'Admin' });
        }

        console.log('\nUsuarios disponibles:');
        usuarios.forEach((u, idx) => {
            console.log(`${idx + 1}. ${u.nombre} (${u.email}) - ${u.rol}`);
        });

        let opcion;
            do {
                opcion = readline.question('Selecciona el número de usuario con el que deseas entrar: ');
                const idx = parseInt(opcion) - 1;
            if (idx >= 0 && idx < usuarios.length) {
                this.usuarioActivo = usuarios[idx];
                console.log(`\n✅ Bienvenido ${this.usuarioActivo.nombre} (${this.usuarioActivo.rol})`);
                break;
            } else {
                    console.log('❌ Opción inválida');
            }
        } while (true);
    }

    // Un único método que muestra el menú y procesa opciones
    mostrarMenu() {
        console.log('\n' + '═'.repeat(50));
        if (this.usuarioActivo) {
            console.log(`👤 Usuario: ${this.usuarioActivo.nombre} (${this.usuarioActivo.rol})`);
        }
        if (this.proyectoActivo) {
            console.log(`🟢 Proyecto activo: [${this.proyectoActivo.clave}] ${this.proyectoActivo.nombre}`);
        }
        console.log('═'.repeat(50));
        console.log('1. 📁 Crear proyecto');
        console.log('2. 📋 Listar proyectos');
        console.log('3. 🎯 Seleccionar proyecto activo');
        console.log('4. 📌 Gestionar issues');
        console.log('5. 🏃 Gestionar sprints');
        console.log('6. 📊 Ver Kanban');
        // Opción de crear usuario solo para admin
        if (this.usuarioActivo && this.usuarioActivo.rol === 'Admin') {
            console.log('7. 👑 Crear usuario');
        }
        console.log('8. 🚪 Salir');
        console.log('═'.repeat(50));
    }

    async menuPrincipal() {
        let opcion;
        do {
            this.mostrarMenu();
            opcion = readline.question('Selecciona una opcion: ');

            switch(opcion) {
                case '1':
                    await this.crearProyecto();
                    break;
                case '2':
                    await this.listarProyectos();
                    break;
                case '3':
                    await this.seleccionarProyecto();
                    break;
                case '4':
                    await this.gestionarIssues();
                    break;
                case '5':
                    await this.gestionarSprints();
                    break;
                case '6':
                    await this.verKanban();
                    break;
                case '7':
                    if (this.usuarioActivo && this.usuarioActivo.rol === 'Admin') {
                        await this.crearUsuario();
                    } else {
                        console.log('❌ Opción no válida');
                    }
                    break;
                case '8':
                    console.log('👋 Hasta luego');
                    this.ejecutando = false;
                    break;
                default:
                    console.log('❌ Opción no válida');
            }

            if (opcion !== '8') {
                readline.question('\nPresiona Enter para continuar...');
            }
        } while (this.ejecutando);
    }

    async crearUsuario() {
        console.log('\n--- CREAR NUEVO USUARIO ---');
        
        const nombre = readline.question('Nombre: ');
        if (!nombre.trim()) {
            console.log('❌ El nombre no puede estar vacío');
            return;
        }

        let email;
        let emailValido = false;
        do {
            email = readline.question('Email: ');
            if (!Usuario.validarEmail(email)) {
                console.log('❌ Email inválido');
            } else {
                const existente = await this.db.buscarUsuarioPorEmail(email);
                if (existente) {
                    console.log('❌ Email ya registrado');
                } else {
                    emailValido = true;
                }
            }
        } while (!emailValido);

        console.log('Roles disponibles: Admin, PM, Dev, QA');
        let rol;
        let rolValido = false;
        do {
            rol = readline.question('Rol: ');
            if (Usuario.validarRol(rol)) {
                rolValido = true;
            } else {
                console.log('❌ Rol inválido. Debe ser uno de: Admin, PM, Dev, QA');
            }
        } while (!rolValido);

        const nuevoUsuario = new Usuario(nombre, email, rol);
        try {
            const resultado = await this.db.guardarUsuario(nuevoUsuario);
            console.log(`\n✅ Usuario creado con ID: ${resultado.id}`);
        } catch (error) {
            console.log('\n❌ Error:', error.message);
        }
    }

    async crearProyecto() {
        console.log('\n--- CREAR NUEVO PROYECTO ---');
        
        const nombre = readline.question('Nombre del proyecto: ');
        if (!nombre.trim()) {
            console.log('❌ El nombre no puede estar vacío');
            return;
        }

        let clave;
        let claveValida = false;
        
        do {
            clave = readline.question('Clave del proyecto (2-10 caracteres alfanuméricos): ');
            
            if (!Proyecto.validarClave(clave)) {
                console.log('❌ Clave inválida. Debe tener 2-10 caracteres alfanuméricos (solo letras y números)');
            } else {
                const claveNormalizada = Proyecto.normalizarClave(clave);
                const existente = await this.db.buscarPorClave(claveNormalizada);
                
                if (existente) {
                    console.log(`❌ La clave "${clave}" ya está en uso. Elige otra.`);
                } else {
                    claveValida = true;
                }
            }
        } while (!claveValida);

        const descripcion = readline.question('Descripción (opcional): ');

        const nuevoProyecto = new Proyecto(nombre, clave, descripcion);
        
        try {
            const resultado = await this.db.guardarProyecto(nuevoProyecto);
            
            console.log('\n✅ PROYECTO CREADO EXITOSAMENTE');
            console.log('   ID:', resultado.id);
            console.log('   Clave:', nuevoProyecto.clave);
            console.log('   Nombre:', nuevoProyecto.nombre);
            console.log('   Descripción:', nuevoProyecto.descripcion || '(vacía)');
            
        } catch (error) {
            console.log('\n❌ Error al guardar:', error.message);
        }
    }

    async listarProyectos() {
        console.log('\n--- LISTA DE PROYECTOS ---');
        
        try {
            const proyectos = await this.db.listarProyectos();
            
            if (proyectos.length === 0) {
                console.log('📭 No hay proyectos');
                return;
            }

            console.log('\nID | Clave | Nombre');
            console.log('─'.repeat(40));
            
            proyectos.forEach(p => {
                const activo = (this.proyectoActivo && this.proyectoActivo.id === p.id) ? '🟢' : '  ';
                console.log(`${activo} ${p.id} | [${p.clave}] | ${p.nombre}`);
            });

        } catch (error) {
            console.log('❌ Error:', error.message);
        }
    }

    async seleccionarProyecto() {
        console.log('\n--- SELECCIONAR PROYECTO ACTIVO ---');
        
        // Obtener lista actualizada
        const proyectos = await this.db.listarProyectos();
        
        if (proyectos.length === 0) {
            console.log('📭 No hay proyectos para seleccionar');
            return;
        }

        // Mostrar lista nuevamente (podrías reusar listarProyectos, pero aquí mostramos sin el símbolo de activo)
        console.log('\nID | Clave | Nombre');
        console.log('─'.repeat(40));
        proyectos.forEach(p => {
            console.log(`   ${p.id} | [${p.clave}] | ${p.nombre}`);
        });

        const id = readline.question('\nID del proyecto a seleccionar: ');
        
        try {
            const proyecto = await this.db.buscarPorId(id);
            
            if (proyecto) {
                this.proyectoActivo = {
                    id: proyecto.id,
                    clave: proyecto.clave,
                    nombre: proyecto.nombre
                };
                console.log(`\n✅ Proyecto activo: [${proyecto.clave}] ${proyecto.nombre}`);
            } else {
                console.log('\n❌ ID no válido. El proyecto activo no cambió.');
            }
        } catch (error) {
            console.log('\n❌ Error:', error.message);
        }
    }

    async gestionarIssues() {
        if (!this.proyectoActivo) {
            console.log('\n❌ Debes seleccionar un proyecto activo primero (opción 3)');
            return;
        }
        console.log(`\n📌 Gestionando issues en ${this.proyectoActivo.nombre}`);
        // Aquí irá la funcionalidad de issues
    }

    async gestionarSprints() {
        if (!this.proyectoActivo) {
            console.log('\n❌ Debes seleccionar un proyecto activo primero (opción 3)');
            return;
        }
        console.log(`\n🏃 Gestionando sprints en ${this.proyectoActivo.nombre}`);
    }

    async verKanban() {
        if (!this.proyectoActivo) {
            console.log('\n❌ Debes seleccionar un proyecto activo primero (opción 3)');
            return;
        }
        console.log(`\n📊 Tablero Kanban de ${this.proyectoActivo.nombre}`);
    }
}

// Iniciar la aplicación
const app = new MiniJiraCLI();
app.iniciar();