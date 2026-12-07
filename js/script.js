
// =============================================================================
// TecnoStore - script.js
// Proyecto final del curso de JavaScript (Módulo 12)
// =============================================================================
//
// Este archivo contiene TODA la lógica de la tienda. Se carga en las 4 páginas
// (index.html, productos.html, carrito.html y contacto.html) y siempre se
// carga DESPUÉS de datos.js, que es el archivo donde se define el array
// "productos" que usamos aquí.
//
// MAPA DEL ARCHIVO (en el orden en que aparece el código):
//
//   1. Variable global y funciones de formato (pesos y dólares)
//   2. Tarjeta de producto: crearTarjeta()
//   3. Mostrar productos: destacados, catálogo, buscador, filtro y orden
//   4. Almacenamiento: guardar, leer y borrar datos en localStorage
//   5. Clase Carrito (y su versión con descuento)
//   6. Interfaz del carrito: contador, lista, total y botones
//   7. Modo oscuro (recuerda la elección del usuario)
//   8. Formulario de contacto: validación, errores y borrador
//   9. Cotización del dólar: consulta a una API, caché y manejo de errores
//
// IDEA GENERAL:
//   - Los DATOS están en datos.js (productos).
//   - La LÓGICA está en funciones y en la clase Carrito.
//   - Lo que se ve en PANTALLA lo dibujan funciones que modifican el DOM.
//
// NOTA: como este mismo archivo se carga en las 4 páginas, muchas partes
// comprueban primero si el elemento existe (por ejemplo "if (contenedor)").
// Así cada página ejecuta solo el código que le corresponde y no hay errores.
// =============================================================================
 
console.log("TecnoStore cargada correctamente");
 
 
// =============================================================================
// 1. VARIABLE GLOBAL Y FUNCIONES DE FORMATO
// =============================================================================
 
// Guarda la cotización del dólar (precio de venta).
// Empieza en null porque la API tarda un momento en responder.
// Debe estar al principio: las tarjetas la consultan al dibujarse.
let cotizacionDolar = null;
 
// Convierte un número en un precio con formato. Ejemplo: 450000 -> "$450.000"
// toLocaleString("es-AR") agrega los puntos de miles.
function formatearPrecio(valor) {
    return "$" + valor.toLocaleString("es-AR");
}
 
// Convierte un monto en pesos a dólares, redondeado y con formato.
// Solo debe usarse cuando cotizacionDolar ya tiene un valor.
function formatearUSD(montoEnPesos) {
    const dolares = montoEnPesos / cotizacionDolar;
    return "US$ " + dolares.toLocaleString("es-AR", { maximumFractionDigits: 0 });
}
 
 
// =============================================================================
// 2. TARJETA DE PRODUCTO
// =============================================================================
 
// Recibe UN producto (un objeto de datos.js) y devuelve el HTML de su tarjeta.
// Esta función no muestra nada por sí sola: solo devuelve texto con HTML.
// La usan los destacados del inicio y el catálogo de productos.
function crearTarjeta(producto) {
    // Etiqueta según el estado del producto.
    // Si no hay stock se muestra "Sin stock"; si no, y está en oferta, "Oferta".
    let etiqueta = "";
 
    if (producto.stock === 0) {
        etiqueta = `<span class="etiqueta etiqueta-agotado">Sin stock</span>`;
    } else if (producto.oferta) {
        etiqueta = `<span class="etiqueta">Oferta</span>`;
    }
 
    // Botón según la disponibilidad (operador ternario).
    // El botón desactivado NO lleva la clase "btn-agregar", así nunca se puede
    // agregar al carrito un producto sin stock.
    // data-id guarda el id del producto para saber cuál se agregó.
    const boton = producto.stock === 0
        ? `<button class="boton" disabled>No disponible</button>`
        : `<button class="boton btn-agregar" data-id="${producto.id}">Agregar al carrito</button>`;
 
    // Precio en dólares: solo aparece si ya tenemos la cotización.
    // Si cotizacionDolar es null, queda un texto vacío y no se muestra nada.
    const precioUSD = cotizacionDolar
        ? `<p class="precio-usd">≈ ${formatearUSD(producto.precio)}</p>`
        : "";
 
    // Template literal: los ${...} se reemplazan por los datos del producto.
    return `
    <article class="tarjeta">
      ${etiqueta}
      <span class="icono">${producto.icono}</span>
      <h3>${producto.nombre}</h3>
      <p class="categoria">${producto.categoria}</p>
      <p class="precio">${formatearPrecio(producto.precio)}</p>
      ${precioUSD}
      ${boton}
    </article>
  `;
}
 
 
// =============================================================================
// 3. MOSTRAR PRODUCTOS
// =============================================================================
 
// ----- 3.1 Productos destacados (página de inicio) -----
 
// Contenedor de index.html. En las demás páginas vale null.
const contenedorDestacados = document.getElementById("productos-destacados");
 
// Dibuja solo los productos con destacado: true.
// Es una función para poder volver a llamarla cuando llegue la cotización.
function mostrarDestacados() {
    // Si no estamos en la página de inicio, no hay nada que dibujar
    if (!contenedorDestacados) {
        return;
    }
 
    // Acumulamos todas las tarjetas en un texto y lo escribimos UNA sola vez
    // (es más eficiente que modificar la página en cada vuelta del bucle).
    let html = "";
 
    for (const producto of productos) {
        if (producto.destacado) {
            html += crearTarjeta(producto);
        }
    }
 
    contenedorDestacados.innerHTML = html;
}
 
// Se ejecuta una vez al cargar la página
mostrarDestacados();
 
// ----- 3.2 Catálogo completo (página de productos) -----
 
// Contenedor de productos.html. En las demás páginas vale null.
const contenedorProductos = document.getElementById("lista-productos");
 
// Dibuja CUALQUIER lista de productos que reciba (todos, filtrados u ordenados).
function mostrarProductos(lista) {
    // Si no hay productos para mostrar, avisamos al usuario
    if (lista.length === 0) {
        contenedorProductos.innerHTML = `<p class="aviso">No se encontraron productos con esos criterios.</p>`;
        return;
    }
 
    // map() convierte cada producto en una tarjeta (texto HTML).
    // join("") une todas las tarjetas en un solo texto, sin comas entre ellas.
    contenedorProductos.innerHTML = lista.map(crearTarjeta).join("");
}
 
// ----- 3.3 Buscador, filtro por categoría y orden por precio -----
 
// Controles de productos.html (en otras páginas valen null)
const inputBuscador = document.getElementById("buscador");
const selectCategoria = document.getElementById("filtro-categoria");
const selectOrden = document.getElementById("orden");
 
// Lee los tres controles y devuelve la lista de productos que corresponde mostrar.
function obtenerProductosFiltrados() {
    // Texto buscado: en minúsculas y sin espacios al principio ni al final
    const texto = inputBuscador.value.toLowerCase().trim();
    const categoria = selectCategoria.value;
    const orden = selectOrden.value;
 
    // filter() crea un array NUEVO con los productos que cumplen las dos condiciones
    const resultado = productos.filter((producto) => {
        // El nombre contiene el texto buscado (si el buscador está vacío, todos lo contienen)
        const coincideNombre = producto.nombre.toLowerCase().includes(texto);
        // Pasa si se eligió "todas" O si la categoría coincide
        const coincideCategoria = categoria === "todas" || producto.categoria === categoria;
 
        // Debe cumplir las dos cosas a la vez (Y)
        return coincideNombre && coincideCategoria;
    });
 
    // Ordenamos según la opción elegida.
    // sort() compara de a dos elementos: si la resta da negativo, "a" va primero.
    // No altera el array original "productos", porque "resultado" es una copia.
    if (orden === "menor") {
        resultado.sort((a, b) => a.precio - b.precio);
    } else if (orden === "mayor") {
        resultado.sort((a, b) => b.precio - a.precio);
    }
 
    return resultado;
}
 
// Junta los dos pasos: obtener la lista filtrada y dibujarla
function actualizarCatalogo() {
    const lista = obtenerProductosFiltrados();
    mostrarProductos(lista);
}
 
// Solo en productos.html: dibuja el catálogo al cargar y conecta los eventos
if (contenedorProductos) {
    actualizarCatalogo();
 
    // "input": se ejecuta con cada letra que se escribe en el buscador
    inputBuscador.addEventListener("input", actualizarCatalogo);
    // "change": se ejecuta cuando se elige otra opción en un selector
    // (se pasa la función SIN paréntesis: se ejecutará cuando ocurra el evento)
    selectCategoria.addEventListener("change", actualizarCatalogo);
    selectOrden.addEventListener("change", actualizarCatalogo);
}
 
 
// =============================================================================
// 4. ALMACENAMIENTO (localStorage)
// =============================================================================
// localStorage guarda datos en el navegador aunque se recargue la página o se
// cierre el navegador. Solo guarda TEXTO, por eso se usa JSON:
//   - JSON.stringify() convierte un valor (array u objeto) en texto para guardarlo.
//   - JSON.parse() convierte ese texto de nuevo en un array u objeto al leerlo.
// Las tres funciones usan try / catch porque localStorage puede fallar
// (almacenamiento bloqueado, datos dañados...) y no queremos que se rompa la página.
 
// Guarda cualquier valor (se convierte a texto JSON)
function guardarDato(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        console.error("No se pudo guardar en localStorage:", error);
    }
}
 
// Lee un valor guardado (si no existe o hay un error, devuelve el valor por defecto)
function leerDato(clave, valorPorDefecto) {
    try {
        const guardado = localStorage.getItem(clave);
        return guardado === null ? valorPorDefecto : JSON.parse(guardado);
    } catch (error) {
        console.error("No se pudo leer de localStorage:", error);
        return valorPorDefecto;
    }
}
 
// Borra un dato guardado
function borrarDato(clave) {
    try {
        localStorage.removeItem(clave);
    } catch (error) {
        console.error("No se pudo borrar de localStorage:", error);
    }
}
 
 
// =============================================================================
// 5. CLASE CARRITO
// =============================================================================
// La clase se ocupa SOLO de los datos del carrito. No toca la pantalla:
// de eso se encargan las funciones de la sección 6.
// El carrito se guarda como un array de objetos con solo dos datos:
//   [ { id: 1, cantidad: 2 }, { id: 5, cantidad: 1 } ]
// El nombre y el precio se buscan en "productos" usando el id.
 
class Carrito {
    // Propiedades privadas (#): solo se pueden usar dentro de la clase.
    // Así el carrito solo se puede modificar mediante sus métodos.
    #items;     // productos del carrito: [{ id, cantidad }]
    #catalogo;  // el array de productos disponibles
    #clave;     // nombre con el que se guarda en localStorage
 
    // El constructor se ejecuta al crear el carrito con "new".
    // Recibe el catálogo y la clave de localStorage (por defecto, "carrito").
    constructor(catalogo, clave = "carrito") {
        this.#catalogo = catalogo;
        this.#clave = clave;
        this.#items = this.#cargar(); // recupera lo que había guardado
    }
 
    // ----- Métodos privados: uso interno de la clase -----
 
    // Recupera el carrito guardado (si no hay nada guardado, empieza vacío)
    #cargar() {
        return leerDato(this.#clave, []);
    }
 
    // Guarda el carrito actual en el navegador
    #guardar() {
        guardarDato(this.#clave, this.#items);
    }
 
    // Busca un producto del catálogo por su id
    #buscarProducto(id) {
        return this.#catalogo.find((p) => p.id === id);
    }
 
    // ----- Getters: consultas que se leen como propiedades (sin paréntesis) -----
    // Ejemplo de uso: carrito.total, carrito.unidades
 
    // Devuelve una COPIA de los productos del carrito.
    // Así, quien la reciba no puede romper el carrito modificándola.
    get items() {
        return [...this.#items];
    }
 
    // true si el carrito no tiene productos
    get estaVacio() {
        return this.#items.length === 0;
    }
 
    // Suma todas las unidades que hay en el carrito.
    // reduce() recorre el array y lo "reduce" a un solo valor (empieza en 0).
    get unidades() {
        return this.#items.reduce((total, item) => total + item.cantidad, 0);
    }
 
    // Calcula el importe total de la compra (precio x cantidad de cada producto)
    get total() {
        return this.#items.reduce((total, item) => {
            const producto = this.#buscarProducto(item.id);
            return total + producto.precio * item.cantidad;
        }, 0);
    }
 
    // ----- Métodos públicos: acciones sobre el carrito -----
 
    // Agrega un producto (o suma una unidad si ya estaba)
    agregar(id) {
        const producto = this.#buscarProducto(id);
 
        // Si el producto no existe o no tiene stock, no hacemos nada
        if (!producto || producto.stock === 0) {
            return;
        }
 
        const item = this.#items.find((i) => i.id === id);
 
        if (item) {
            // Ya estaba en el carrito: sumamos una unidad sin superar el stock
            if (item.cantidad < producto.stock) {
                item.cantidad++;
            }
        } else {
            // Es nuevo: lo agregamos con cantidad 1
            this.#items.push({ id: id, cantidad: 1 });
        }
 
        this.#guardar();
    }
 
    // Suma o resta unidades (cambio = 1 o -1)
    cambiarCantidad(id, cambio) {
        const item = this.#items.find((i) => i.id === id);
        const producto = this.#buscarProducto(id);
 
        if (!item) {
            return;
        }
 
        const nuevaCantidad = item.cantidad + cambio;
 
        // Si la cantidad llega a 0, quitamos el producto del carrito
        if (nuevaCantidad <= 0) {
            this.quitar(id);
            return;
        }
 
        // No se puede superar el stock disponible
        if (nuevaCantidad > producto.stock) {
            return;
        }
 
        item.cantidad = nuevaCantidad;
        this.#guardar();
    }
 
    // Elimina un producto del carrito.
    // filter() crea un array nuevo SIN el producto indicado.
    quitar(id) {
        this.#items = this.#items.filter((item) => item.id !== id);
        this.#guardar();
    }
 
    // Deja el carrito vacío
    vaciar() {
        this.#items = [];
        this.#guardar();
    }
}
 
// Carrito que aplica un descuento cuando la compra supera un monto.
// "extends" hace que HEREDE todo lo de Carrito (métodos y getters).
class CarritoConDescuento extends Carrito {
    constructor(catalogo, porcentaje, minimo) {
        // super() llama al constructor de la clase padre.
        // Debe ejecutarse ANTES de usar "this".
        super(catalogo);
        this.porcentaje = porcentaje; // porcentaje de descuento (ej.: 10)
        this.minimo = minimo;         // monto mínimo para que se aplique
    }
 
    // Monto que se descuenta (0 si no se alcanza el mínimo).
    // super.total es el total de la clase padre, sin descuento.
    get descuento() {
        const subtotal = super.total;
        return subtotal >= this.minimo ? Math.round(subtotal * this.porcentaje / 100) : 0;
    }
 
    // Sobrescribe el total de la clase padre restándole el descuento.
    // El resto del programa sigue usando carrito.total sin enterarse del cambio.
    get total() {
        return super.total - this.descuento;
    }
}
 
// Creamos el carrito de la tienda (una instancia de la clase).
// Con este descuento: 10 % en compras de $1.000.000 o más.
// Para usar el carrito sin descuento, reemplaza esta línea por:
//     const carrito = new Carrito(productos);
const carrito = new CarritoConDescuento(productos, 10, 1000000);
 
 
// =============================================================================
// 6. INTERFAZ DEL CARRITO
// =============================================================================
// Estas funciones conectan la clase Carrito con la pantalla (el DOM).
// Después de cada acción sobre el carrito hay que actualizar lo que se ve.
 
// Número que aparece junto a "Carrito" en el menú (existe en las 4 páginas)
const contadorCarrito = document.getElementById("contador-carrito");
 
// Muestra el número de unidades junto a "Carrito" en el menú
function actualizarContador() {
    contadorCarrito.textContent = carrito.unidades;
}
 
// ----- Botones "Agregar al carrito" (en Inicio y Productos) -----
// Las tarjetas se crean con JavaScript, así que sus botones no existen cuando
// carga la página. Por eso usamos DELEGACIÓN DE EVENTOS: escuchamos los clics
// en todo el documento y comprobamos si se hizo clic en un botón "btn-agregar".
document.addEventListener("click", (evento) => {
    // closest() sube desde el elemento clicado hasta encontrar ese botón (o null)
    const boton = evento.target.closest(".btn-agregar");
 
    if (boton) {
        // dataset.id lee el atributo data-id. Siempre es texto, por eso Number().
        const id = Number(boton.dataset.id);
 
        carrito.agregar(id);
        actualizarContador();
 
        // Mensaje breve de confirmación en el botón durante 1 segundo
        boton.textContent = "¡Agregado!";
        setTimeout(() => {
            boton.textContent = "Agregar al carrito";
        }, 1000);
    }
});
 
// ----- Página del carrito (carrito.html) -----
 
// Elementos de carrito.html. En las demás páginas valen null.
const listaCarrito = document.getElementById("lista-carrito");
const totalCarrito = document.getElementById("total-carrito");
 
// Dibuja los productos del carrito y el total
function mostrarCarrito() {
    // Si no estamos en carrito.html, no hay nada que dibujar
    if (!listaCarrito) {
        return;
    }
 
    // Carrito vacío: mensaje con enlace al catálogo y total en cero
    if (carrito.estaVacio) {
        listaCarrito.innerHTML = `<p class="aviso">Tu carrito está vacío. Agrega productos desde el <a href="productos.html">catálogo</a>.</p>`;
        totalCarrito.textContent = formatearPrecio(0);
        return;
    }
 
    // Una fila por cada producto del carrito.
    // Cada item solo tiene id y cantidad: el resto de los datos se busca en "productos".
    const filas = carrito.items.map((item) => {
 
        const producto = productos.find((p) => p.id === item.id);
 
        // Los botones llevan data-id (y data-accion) para saber a qué producto
        // y qué acción se refieren cuando el usuario hace clic.
        return `
      <div class="item-carrito">
        <div class="item-info">
          <span class="icono">${producto.icono}</span>
          <div>
            <h3>${producto.nombre}</h3>
            <p class="precio">${formatearPrecio(producto.precio)} c/u</p>
          </div>
        </div>
 
        <div class="item-cantidad">
          <button class="btn-cantidad" data-accion="restar" data-id="${producto.id}">-</button>
          <span>${item.cantidad}</span>
          <button class="btn-cantidad" data-accion="sumar" data-id="${producto.id}">+</button>
        </div>
 
        <p class="item-subtotal">${formatearPrecio(producto.precio * item.cantidad)}</p>
 
        <button class="btn-quitar" data-id="${producto.id}">Quitar</button>
      </div>
    `;
    });
 
    listaCarrito.innerHTML = filas.join("");
 
    // Línea de descuento (solo existe en CarritoConDescuento;
    // en un Carrito normal carrito.descuento vale undefined y no se muestra nada)
    if (carrito.descuento > 0) {
        listaCarrito.innerHTML += `<p class="aviso">Descuento aplicado: -${formatearPrecio(carrito.descuento)}</p>`;
    }
 
    // Total en pesos y, si ya tenemos la cotización, su equivalente en dólares
    const totalEnDolares = cotizacionDolar ? ` (≈ ${formatearUSD(carrito.total)})` : "";
    totalCarrito.textContent = formatearPrecio(carrito.total) + totalEnDolares;
}
 
// Actualiza todo lo que depende del carrito: el número del menú y la lista
function actualizarInterfaz() {
    actualizarContador();
    mostrarCarrito();
}
 
// Botones de cada fila del carrito: +, - y "Quitar" (delegación de eventos).
// Un solo evento sobre la lista detecta sobre qué botón se hizo clic,
// aunque las filas se vuelvan a crear cada vez que algo cambia.
if (listaCarrito) {
    listaCarrito.addEventListener("click", (evento) => {
        const boton = evento.target.closest("button");
 
        // Si el clic no fue sobre un botón, no hacemos nada
        if (!boton) {
            return;
        }
 
        const id = Number(boton.dataset.id);
 
        if (boton.classList.contains("btn-quitar")) {
            carrito.quitar(id);
        } else if (boton.dataset.accion === "sumar") {
            carrito.cambiarCantidad(id, 1);
        } else if (boton.dataset.accion === "restar") {
            carrito.cambiarCantidad(id, -1);
        }
 
        // Una sola llamada sirve para los tres casos
        actualizarInterfaz();
    });
}
 
// Botones "Vaciar carrito" y "Finalizar compra" (solo existen en carrito.html)
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
 
if (btnVaciar) {
    btnVaciar.addEventListener("click", () => {
        // confirm() muestra un cuadro con Aceptar y Cancelar
        if (confirm("¿Seguro que quieres vaciar el carrito?")) {
            carrito.vaciar();
            actualizarInterfaz();
        }
    });
}
 
if (btnComprar) {
    btnComprar.addEventListener("click", () => {
        if (carrito.estaVacio) {
            alert("Tu carrito está vacío.");
            return;
        }
 
        // En un proyecto real, aquí se enviaría el pedido a un servidor
        alert(`¡Gracias por tu compra! Total: ${formatearPrecio(carrito.total)}`);
        carrito.vaciar();
        actualizarInterfaz();
    });
}
 
// Al cargar la página, mostramos el estado actual del carrito
// (el carrito guardado en localStorage se recupera al crear la instancia)
actualizarInterfaz();
 
 
// =============================================================================
// 7. MODO OSCURO (con memoria)
// =============================================================================
// El botón se crea con JavaScript y se agrega al menú, por eso no hace falta
// modificar el HTML. El modo se activa agregando la clase "modo-oscuro" al <body>
// y el CSS se encarga del resto de los colores.
 
const menu = document.querySelector(".menu");
const btnTema = document.createElement("button"); // crea un botón nuevo
 
btnTema.className = "btn-tema";
// aria-label ayuda a los lectores de pantalla, porque el botón solo tiene un icono
btnTema.setAttribute("aria-label", "Cambiar entre modo claro y oscuro");
menu.appendChild(btnTema); // lo inserta al final del menú
 
// Aplica el tema indicado ("claro" u "oscuro") y actualiza el botón
function aplicarTema(tema) {
    const esOscuro = tema === "oscuro";
 
    // toggle con segundo parámetro: true agrega la clase, false la quita
    document.body.classList.toggle("modo-oscuro", esOscuro);
    btnTema.textContent = esOscuro ? "☀️" : "🌙";
}
 
// Al cargar la página, recuperamos el tema guardado (por defecto, claro)
aplicarTema(leerDato("tema", "claro"));
 
// Al pulsar el botón: cambia al tema contrario y lo guarda para la próxima visita
btnTema.addEventListener("click", () => {
    const nuevoTema = document.body.classList.contains("modo-oscuro") ? "claro" : "oscuro";
 
    aplicarTema(nuevoTema);
    guardarDato("tema", nuevoTema);
});
 
 
// =============================================================================
// 8. FORMULARIO DE CONTACTO (contacto.html)
// =============================================================================
// El formulario tiene el atributo "novalidate" para que el navegador no valide
// por su cuenta: la validación la hacemos nosotros con JavaScript.
 
// Formulario de contacto.html. En las demás páginas vale null.
const formContacto = document.getElementById("form-contacto");
 
// ----- Reglas de validación -----
// Cada función recibe el texto de un campo y devuelve un mensaje de error,
// o "" (texto vacío) si todo está bien. trim() elimina espacios al inicio y al final.
 
function validarNombre(valor) {
    const nombre = valor.trim();
 
    if (nombre === "") {
        return "Escribe tu nombre.";
    }
 
    if (nombre.length < 3) {
        return "El nombre debe tener al menos 3 caracteres.";
    }
 
    return "";
}
 
function validarEmail(valor) {
    const email = valor.trim();
    // Expresión regular: texto sin espacios ni @, luego una @, luego texto,
    // un punto y más texto. Ejemplo válido: ana@correo.com
    const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 
    if (email === "") {
        return "Escribe tu correo electrónico.";
    }
 
    // patron.test() devuelve true si el texto cumple el patrón
    if (!patron.test(email)) {
        return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
    }
 
    return "";
}
 
function validarMensaje(valor) {
    const mensaje = valor.trim();
 
    if (mensaje === "") {
        return "Escribe tu mensaje.";
    }
 
    if (mensaje.length < 10) {
        return "El mensaje debe tener al menos 10 caracteres.";
    }
 
    return "";
}
 
// ----- Mostrar errores en pantalla -----
 
// Muestra (o borra) el mensaje de error de un campo.
// El espacio del error tiene un id con el patrón "error-" + id del campo
// (por ejemplo, el campo "nombre" tiene su error en "error-nombre").
function mostrarError(campo, mensaje) {
    const spanError = document.getElementById("error-" + campo.id);
 
    spanError.textContent = mensaje;
    // Agrega la clase "invalido" (borde rojo) si hay error; la quita si no lo hay
    campo.classList.toggle("invalido", mensaje !== "");
}
 
// Valida un campo según su id y devuelve true si es válido
function validarCampo(campo) {
    let mensaje = "";
 
    // Elegimos la regla que corresponde a cada campo
    switch (campo.id) {
        case "nombre":
            mensaje = validarNombre(campo.value);
            break;
        case "email":
            mensaje = validarEmail(campo.value);
            break;
        case "mensaje":
            mensaje = validarMensaje(campo.value);
            break;
    }
 
    mostrarError(campo, mensaje);
    return mensaje === "";
}
 
// ----- Eventos del formulario (solo en contacto.html) -----
if (formContacto) {
    const campoNombre = document.getElementById("nombre");
    const campoEmail = document.getElementById("email");
    const campoMensaje = document.getElementById("mensaje");
    const campos = [campoNombre, campoEmail, campoMensaje];
    const mensajeFormulario = document.getElementById("mensaje-formulario");
 
    // Guarda lo que el usuario lleva escrito (borrador) en localStorage
    function guardarBorrador() {
        guardarDato("borrador-contacto", {
            nombre: campoNombre.value,
            email: campoEmail.value,
            mensaje: campoMensaje.value
        });
    }
 
    // Al cargar la página, recuperamos el borrador si existe.
    // Así el usuario no pierde lo que escribió si cambia de página sin enviar.
    const borrador = leerDato("borrador-contacto", null);
 
    if (borrador) {
        campoNombre.value = borrador.nombre;
        campoEmail.value = borrador.email;
        campoMensaje.value = borrador.mensaje;
    }
 
    // Evento input: se ejecuta cada vez que el usuario escribe en un campo
    campos.forEach((campo) => {
        campo.addEventListener("input", () => {
            mensajeFormulario.textContent = "";
 
            // Si el campo tenía un error, lo revalidamos para que desaparezca al corregirlo
            // (así no molestamos al usuario con errores mientras escribe por primera vez)
            if (campo.classList.contains("invalido")) {
                validarCampo(campo);
            }
 
            guardarBorrador();
        });
    });
 
    // Evento submit: se ejecuta al pulsar "Enviar mensaje"
    formContacto.addEventListener("submit", (evento) => {
        // Evita que el navegador recargue la página, que es lo que haría por defecto
        evento.preventDefault();
 
        // Validamos todos los campos (así se muestran todos los errores a la vez).
        // map() devuelve un array de true/false, uno por campo.
        const resultados = campos.map((campo) => validarCampo(campo));
        const todoValido = !resultados.includes(false);
 
        // Si hay errores: avisamos y llevamos el cursor al primer campo con error
        if (!todoValido) {
            mensajeFormulario.textContent = "Revisa los campos marcados en rojo.";
            mensajeFormulario.classList.add("con-error");
            campos.find((campo) => campo.classList.contains("invalido")).focus();
            return;
        }
 
        const nombre = campoNombre.value.trim();
 
        // Guardamos el mensaje enviado en la lista de mensajes.
        // (En un sitio real se enviaría a un servidor; aquí es solo para practicar.)
        const enviados = leerDato("mensajes-contacto", []);
 
        enviados.push({
            nombre: nombre,
            email: campoEmail.value.trim(),
            mensaje: campoMensaje.value.trim(),
            fecha: new Date().toLocaleString("es-AR")
        });
 
        guardarDato("mensajes-contacto", enviados);
 
        // Limpiamos el formulario y el borrador
        borrarDato("borrador-contacto");
        formContacto.reset();
 
        // textContent (y no innerHTML) escribe el texto sin interpretarlo como HTML
        mensajeFormulario.classList.remove("con-error");
        mensajeFormulario.textContent = `¡Gracias, ${nombre}! Recibimos tu mensaje.`;
    });
}
 
 
// =============================================================================
// 9. COTIZACIÓN DEL DÓLAR (API)
// =============================================================================
// Consultamos DolarApi.com, un servicio público y gratuito que devuelve la
// cotización del dólar en Argentina, para mostrar los precios también en dólares.
// Si la API falla, la tienda sigue funcionando y muestra los precios solo en pesos.
 
// Constantes de configuración (en mayúsculas por convención)
const URL_DOLAR = "https://dolarapi.com/v1/dolares/oficial";
const TIEMPO_CACHE = 60 * 60 * 1000; // 1 hora, en milisegundos
 
// Pide la cotización a la API. Si algo sale mal, lanza un error.
// "async" permite usar "await" dentro de la función.
async function pedirCotizacion() {
    // await espera la respuesta de la API antes de seguir con la línea siguiente
    const respuesta = await fetch(URL_DOLAR);
 
    // fetch solo falla si no hay conexión. Si el servidor responde con un error
    // (404, 500...) hay que comprobarlo nosotros con respuesta.ok
    if (!respuesta.ok) {
        throw new Error(`La API respondió con el error ${respuesta.status}`);
    }
 
    // Convierte el cuerpo de la respuesta (JSON) en un objeto de JavaScript
    const datos = await respuesta.json();
 
    // Nunca suponemos que un servicio externo responde lo que esperamos: validamos
    if (typeof datos.venta !== "number") {
        throw new Error("La respuesta de la API no tiene el formato esperado");
    }
 
    // Devolvemos solo lo que necesitamos.
    // guardadoEn sirve para saber cuánto hace que se guardó (caché).
    return {
        venta: datos.venta,
        fecha: datos.fechaActualizacion,
        guardadoEn: Date.now()
    };
}
 
// Texto informativo en el pie de página (se crea con JavaScript)
const pie = document.querySelector(".pie");
const infoDolar = document.createElement("p");
 
infoDolar.className = "info-dolar";
// Estado de carga: le avisa al usuario que se está consultando la cotización
infoDolar.textContent = "Consultando la cotización del dólar...";
pie.appendChild(infoDolar);
 
// Muestra la cotización usada, o un aviso si no se pudo obtener
function mostrarEstadoCotizacion(cotizacion, desactualizada) {
    // Sin cotización: avisamos que los precios se ven solo en pesos
    if (!cotizacion) {
        infoDolar.textContent = "No pudimos obtener la cotización del dólar. Los precios se muestran solo en pesos.";
        return;
    }
 
    const fecha = new Date(cotizacion.fecha).toLocaleDateString("es-AR");
    const aviso = desactualizada ? " (última cotización guardada)" : "";
 
    infoDolar.textContent = `Dólar oficial: ${formatearPrecio(cotizacion.venta)} · actualizado el ${fecha}${aviso}`;
}
 
// Carga la cotización con este orden de prioridad:
//   1. Si hay una guardada de hace menos de 1 hora, la usa (sin pedirla de nuevo).
//   2. Si no, la pide a la API y la guarda.
//   3. Si la API falla, usa la última guardada aunque sea antigua (si existe).
//   4. Si no hay ninguna, la tienda muestra los precios solo en pesos.
async function cargarCotizacion() {
    const guardada = leerDato("cotizacion-dolar", null);
    const esReciente = guardada && Date.now() - guardada.guardadoEn < TIEMPO_CACHE;
 
    let cotizacion = esReciente ? guardada : null;
    let desactualizada = false;
 
    if (!cotizacion) {
        try {
            cotizacion = await pedirCotizacion();
            guardarDato("cotizacion-dolar", cotizacion);
        } catch (error) {
            // Este mensaje en rojo en la consola es normal cuando falla la API
            console.error("No se pudo obtener la cotización del dólar:", error);
 
            // Si falló, usamos la última cotización guardada (aunque sea antigua), si existe
            cotizacion = guardada;
            desactualizada = true;
        }
    }
 
    cotizacionDolar = cotizacion ? cotizacion.venta : null;
    mostrarEstadoCotizacion(cotizacion, desactualizada);
    refrescarPrecios();
}
 
 
// Vuelve a dibujar todo lo que muestra precios, para que aparezcan los precios
// en dólares apenas llega la cotización
function refrescarPrecios() {
    mostrarDestacados();
 
    // actualizarCatalogo() usa el buscador y los selectores, que solo existen en
    // productos.html. Conserva la búsqueda, categoría y orden elegidos.
    if (contenedorProductos) {
        actualizarCatalogo();
    }
 
    mostrarCarrito();
}
 
// Al cargar la página, pedimos la cotización.
// Debe ser la ÚLTIMA línea del archivo: necesita que todo lo anterior ya esté definido.
cargarCotizacion();