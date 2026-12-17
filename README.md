# TecnoStore

Mini tienda online de tecnología hecha con HTML, CSS y JavaScript. Es el proyecto final del curso de JavaScript de APINEM, y el proyecto que se usa como guía en el curso de Git y GitHub.

![Página de inicio de TecnoStore](docs/tecnostore.png)

## Características

- Catálogo de productos con filtros.
- Carrito de compras que se mantiene al recargar la página (localStorage).
- Formulario de contacto con validación.
- Precios convertidos según la cotización del dólar, obtenida desde una API.
- Cupones de descuento (en desarrollo, en una rama aparte).

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de las páginas |
| CSS3 | Estilos y diseño responsive |
| JavaScript | Catálogo, filtros, carrito y formulario |
| localStorage | Guardar el carrito en el navegador |
| API de cotización del dólar | Convertir los precios |

## Estructura del proyecto

~~~
tecnostore-git/
│
├── index.html        # Página de inicio
├── productos.html    # Catálogo de productos
├── carrito.html      # Carrito de compras
├── contacto.html     # Formulario de contacto
│
├── css/
│   └── style.css     # Estilos del sitio
│
├── js/
│   ├── datos.js      # Lista de productos
│   ├── script.js     # Lógica del sitio
│   └── cupones.js    # Cupones de descuento (en desarrollo)
│
└── docs/
    └── captura-inicio.png
~~~

## Cómo ejecutarlo

No requiere instalación. Solo necesitás Git y un navegador.

~~~bash
git clone https://github.com/tu-usuario/tecnostore.git tecnostore-git
cd tecnostore-git
~~~

Después, abrí `index.html` en el navegador (doble clic) o, si usás VS Code, con la extensión Live Server.

## Cómo contribuir

1. Hacé un fork del repositorio.
2. Creá una rama para tu cambio: `git switch -c feature/mi-mejora`.
3. Guardá tus cambios con commits claros y subí la rama a tu fork.
4. Abrí un pull request describiendo qué cambiaste y por qué.

Si encontrás un error o tenés una idea, abrí un issue.

## Estado del proyecto

- [x] Catálogo y filtros
- [x] Carrito con localStorage
- [x] Formulario de contacto
- [ ] Cupones de descuento
- [ ] Página de preguntas frecuentes

## Autor

Hecho por [tu-usuario](https://github.com/tu-usuario) como parte del curso de Git y GitHub de APINEM.

## Licencia

Proyecto educativo. Próximamente se agregará un archivo `LICENSE`.