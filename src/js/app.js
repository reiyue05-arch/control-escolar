const idAlumno = document.getElementById('idAlumno');
const nombre = document.getElementById('nombre');
const apellidos = document.getElementById('apellidos');
const edad = document.getElementById('edad');
const grado = document.getElementById('grado');
const grupo = document.getElementById('grupo');

const btnGuardar = document.getElementById('btnGuardar');
const btnActualizar = document.getElementById('btnActualizar');
const listaAlumnos = document.getElementById('listaAlumnos');

// Envía solicitudes al servidor Express.
async function solicitar(ruta, metodo = 'GET', datos) {
    const opciones = { method: metodo };

    if (datos !== undefined) {
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(ruta, opciones);
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.detalles?.join('\n') ||
            resultado.error ||
            'No se pudo completar la operación.'
        );
    }

    return resultado;
}

function obtenerDatos() {
    if (
        !nombre.value.trim() ||
        !apellidos.value.trim() ||
        !edad.value ||
        !grado.value ||
        !grupo.value
    ) {
        throw new Error('Completa todos los campos.');
    }

    return {
        nombre: nombre.value.trim(),
        apellidos: apellidos.value.trim(),
        edad: Number(edad.value),
        grado: Number(grado.value),
        grupo: grupo.value
    };
}

function limpiarFormulario() {
    idAlumno.value = '';
    nombre.value = '';
    apellidos.value = '';
    edad.value = '';
    grado.value = '';
    grupo.value = '';

    btnGuardar.style.display = 'inline-block';
    btnActualizar.style.display = 'none';
}

function mostrarMensajeTabla(mensaje) {
    const fila = document.createElement('tr');
    const celda = document.createElement('td');

    celda.colSpan = 7;
    celda.textContent = mensaje;
    fila.appendChild(celda);
    listaAlumnos.replaceChildren(fila);
}

async function mostrarAlumnos() {
    mostrarMensajeTabla('Cargando alumnos...');

    try {
        const alumnos = await solicitar('/api/alumnos');

        if (alumnos.length === 0) {
            mostrarMensajeTabla('No hay alumnos registrados.');
            return;
        }

        listaAlumnos.replaceChildren();

        for (const alumno of alumnos) {
            const fila = document.createElement('tr');

            for (const campo of [
                'id', 'nombre', 'apellidos', 'edad', 'grado', 'grupo'
            ]) {
                const celda = document.createElement('td');
                celda.textContent = alumno[campo];
                fila.appendChild(celda);
            }

            const acciones = document.createElement('td');
            const editar = document.createElement('button');
            const eliminar = document.createElement('button');

            editar.textContent = 'Editar';
            editar.className = 'btn-editar';
            editar.addEventListener('click', () => {
                idAlumno.value = alumno.id;
                nombre.value = alumno.nombre;
                apellidos.value = alumno.apellidos;
                edad.value = alumno.edad;
                grado.value = alumno.grado;
                grupo.value = alumno.grupo;

                btnGuardar.style.display = 'none';
                btnActualizar.style.display = 'inline-block';
                nombre.focus();
            });

            eliminar.textContent = 'Eliminar';
            eliminar.className = 'btn-eliminar';
            eliminar.addEventListener('click', async () => {
                if (!confirm(`¿Eliminar al alumno ${alumno.nombre}?`)) {
                    return;
                }

                eliminar.disabled = true;

                try {
                    const resultado = await solicitar(
                        `/api/alumnos/${alumno.id}`,
                        'DELETE'
                    );

                    if (idAlumno.value === String(alumno.id)) {
                        limpiarFormulario();
                    }

                    alert(resultado.mensaje);
                    await mostrarAlumnos();
                } catch (error) {
                    alert(error.message);
                } finally {
                    eliminar.disabled = false;
                }
            });

            acciones.append(editar, eliminar);
            fila.appendChild(acciones);
            listaAlumnos.appendChild(fila);
        }
    } catch (error) {
        mostrarMensajeTabla(error.message);
    }
}

async function guardar(actualizar) {
    const boton = actualizar ? btnActualizar : btnGuardar;
    boton.disabled = true;

    try {
        const datos = obtenerDatos();

        if (actualizar && !idAlumno.value) {
            throw new Error('Selecciona un alumno para actualizar.');
        }

        const ruta = actualizar
            ? `/api/alumnos/${idAlumno.value}`
            : '/api/alumnos';

        const resultado = await solicitar(
            ruta,
            actualizar ? 'PUT' : 'POST',
            datos
        );

        limpiarFormulario();
        alert(resultado.mensaje);
        await mostrarAlumnos();
    } catch (error) {
        alert(error.message);
    } finally {
        boton.disabled = false;
    }
}

btnGuardar.addEventListener('click', () => guardar(false));
btnActualizar.addEventListener('click', () => guardar(true));

mostrarAlumnos();