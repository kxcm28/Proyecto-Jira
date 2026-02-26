class Proyecto {
    constructor(nombre, clave, descripcion = '') {
        this.nombre = nombre;
        this.clave = clave;
        this.descripcion = descripcion;
        this.fechaCreacion = new Date();
        this.activo = true;
    }

    // Validar que la clave cumpla con los requisitos
    static validarClave(clave) {
        // 2-10 caracteres alfanuméricos
        const regex = /^[a-zA-Z0-9]{2,10}$/;
        return regex.test(clave);
    }

    // Convertir a minúsculas para guardar (evitar duplicados como "API" vs "api")
    static normalizarClave(clave) {
        return clave.toLowerCase();
    }

    // Para mostrar el proyecto en consola
    toString() {
        return `[${this.clave}] ${this.nombre} - ${this.descripcion || 'Sin descripción'}`;
    }

    // Para guardar en base de datos
    toJSON() {
        return {
            nombre: this.nombre,
            clave: this.clave,
            descripcion: this.descripcion,
            fechaCreacion: this.fechaCreacion.toISOString(),
            activo: this.activo
        };
    }
}

module.exports = Proyecto;