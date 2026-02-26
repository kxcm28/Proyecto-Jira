class Usuario {
    constructor(nombre, email, rol) {
        this.nombre = nombre;
        this.email = email;
        this.rol = rol; // 'Admin', 'PM', 'Dev', 'QA'
        this.fechaCreacion = new Date();
        this.activo = true;
    }

    static validarEmail(email) {
        // Validación simple de email
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    static rolesValidos = ['Admin', 'PM', 'Dev', 'QA'];

    static validarRol(rol) {
        return Usuario.rolesValidos.includes(rol);
    }

    toString() {
        return `${this.nombre} (${this.email}) - Rol: ${this.rol}`;
    }

    toJSON() {
        return {
            nombre: this.nombre,
            email: this.email,
            rol: this.rol,
            fechaCreacion: this.fechaCreacion.toISOString(),
            activo: this.activo
        };
    }
}

module.exports = Usuario;