// Importaciones de Firebase

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc
}
from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";


// Configuración de Firebase

const firebaseConfig = {

    apiKey: "AIzaSyBilyXRF0CVb8_pLowEYxVdVGPtj5PSSNU",

    authDomain: "r4-aplicacion-con-bd.firebaseapp.com",

    projectId: "r4-aplicacion-con-bd",

    storageBucket: "r4-aplicacion-con-bd.firebasestorage.app",

    messagingSenderId: "296191818730",

    appId: "1:296191818730:web:55c85012ea6cedf2961093"

};


const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

// Referencias a los elementos del formulario

const idAlumno = document.getElementById("idAlumno");
const nombre = document.getElementById("nombre");
const apellidos = document.getElementById("apellidos");
const edad = document.getElementById("edad");
const grado = document.getElementById("grado");
const grupo = document.getElementById("grupo");

const btnGuardar = document.getElementById("btnGuardar");
const btnActualizar = document.getElementById("btnActualizar");
const listaAlumnos = document.getElementById("listaAlumnos");


// Nombre de la colección en Firestore

const alumnosRef = collection(db, "alumnos");


// Función para validar los datos

function validarFormulario() {

    const nombreValor = nombre.value.trim();
    const apellidosValor = apellidos.value.trim();
    const edadValor = Number(edad.value);
    const gradoValor = Number(grado.value);
    const grupoValor = grupo.value;

    if (
        nombreValor === "" ||
        apellidosValor === "" ||
        edad.value === "" ||
        grado.value === "" ||
        grupoValor === ""
    ) {
        alert("Completa todos los campos.");
        return false;
    }

    if (!Number.isInteger(edadValor) || edadValor < 5 || edadValor > 100) {
        alert("La edad debe ser un número entero entre 5 y 100.");
        return false;
    }

    if (!Number.isInteger(gradoValor) || gradoValor < 1 || gradoValor > 6) {
        alert("El grado debe ser un número entero entre 1 y 6.");
        return false;
    }

    return true;
}


// Función para limpiar el formulario

function limpiarFormulario() {

    idAlumno.value = "";
    nombre.value = "";
    apellidos.value = "";
    edad.value = "";
    grado.value = "";
    grupo.value = "";

    btnGuardar.style.display = "inline-block";
    btnActualizar.style.display = "none";

    nombre.focus();
}


// CREATE: guardar un alumno

btnGuardar.addEventListener("click", async () => {

    if (!validarFormulario()) {
        return;
    }

    try {

        await addDoc(alumnosRef, {
            nombre: nombre.value.trim(),
            apellidos: apellidos.value.trim(),
            edad: Number(edad.value),
            grado: Number(grado.value),
            grupo: grupo.value
        });

        alert("Alumno registrado correctamente.");

        limpiarFormulario();
        mostrarAlumnos();

    } catch (error) {

        console.error("Error al registrar al alumno:", error);

        alert(
            "No se pudo registrar al alumno. Revisa la conexión y la configuración de Firestore."
        );
    }
});


// READ: consultar y mostrar los alumnos

async function mostrarAlumnos() {

    listaAlumnos.innerHTML = `
        <tr>
            <td colspan="7">Cargando alumnos...</td>
        </tr>
    `;

    try {

        const consulta = await getDocs(alumnosRef);

        listaAlumnos.innerHTML = "";

        if (consulta.empty) {

            listaAlumnos.innerHTML = `
                <tr>
                    <td colspan="7">No hay alumnos registrados.</td>
                </tr>
            `;

            return;
        }

        consulta.forEach((documento) => {

            const alumno = documento.data();
            const identificador = documento.id;

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${identificador}</td>
                <td>${escaparHTML(alumno.nombre)}</td>
                <td>${escaparHTML(alumno.apellidos)}</td>
                <td>${alumno.edad}</td>
                <td>${alumno.grado}</td>
                <td>${escaparHTML(alumno.grupo)}</td>
                <td>
                    <button class="btn-editar">Editar</button>
                    <button class="btn-eliminar">Eliminar</button>
                </td>
            `;

            const btnEditar = fila.querySelector(".btn-editar");
            const btnEliminar = fila.querySelector(".btn-eliminar");

            btnEditar.addEventListener("click", () => {
                prepararEdicion(identificador, alumno);
            });

            btnEliminar.addEventListener("click", () => {
                eliminarAlumno(identificador, alumno.nombre);
            });

            listaAlumnos.appendChild(fila);
        });

    } catch (error) {

        console.error("Error al consultar alumnos:", error);

        listaAlumnos.innerHTML = `
            <tr>
                <td colspan="7">
                    No se pudieron consultar los alumnos.
                </td>
            </tr>
        `;
    }
}


// Preparar el formulario para editar

function prepararEdicion(identificador, alumno) {

    idAlumno.value = identificador;
    nombre.value = alumno.nombre;
    apellidos.value = alumno.apellidos;
    edad.value = alumno.edad;
    grado.value = alumno.grado;
    grupo.value = alumno.grupo;

    btnGuardar.style.display = "none";
    btnActualizar.style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// UPDATE: actualizar un alumno

btnActualizar.addEventListener("click", async () => {

    if (!validarFormulario()) {
        return;
    }

    const identificador = idAlumno.value;

    if (identificador === "") {
        alert("No se ha seleccionado ningún alumno.");
        return;
    }

    try {

        const alumnoDoc = doc(db, "alumnos", identificador);

        await updateDoc(alumnoDoc, {
            nombre: nombre.value.trim(),
            apellidos: apellidos.value.trim(),
            edad: Number(edad.value),
            grado: Number(grado.value),
            grupo: grupo.value
        });

        alert("Alumno actualizado correctamente.");

        limpiarFormulario();
        mostrarAlumnos();

    } catch (error) {

        console.error("Error al actualizar al alumno:", error);

        alert("No se pudo actualizar la información.");
    }
});


// DELETE: eliminar un alumno

async function eliminarAlumno(identificador, nombreAlumno) {

    const confirmacion = confirm(
        `¿Deseas eliminar al alumno ${nombreAlumno}?`
    );

    if (!confirmacion) {
        return;
    }

    try {

        const alumnoDoc = doc(db, "alumnos", identificador);

        await deleteDoc(alumnoDoc);

        alert("Alumno eliminado correctamente.");

        mostrarAlumnos();

    } catch (error) {

        console.error("Error al eliminar al alumno:", error);

        alert("No se pudo eliminar al alumno.");
    }
}


// Evitar que textos ingresados se interpreten como código HTML

function escaparHTML(texto) {

    const elemento = document.createElement("div");
    elemento.textContent = texto ?? "";

    return elemento.innerHTML;
}


// Cargar los alumnos cuando se abra la aplicación

mostrarAlumnos();