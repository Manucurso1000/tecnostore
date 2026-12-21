# Cómo colaborar en TecnoStore

¡Gracias por querer colaborar en este proyecto!

Para mantener el trabajo organizado, seguí estas instrucciones antes de realizar cambios.

## Flujo de trabajo

1. No se suben cambios directamente a main.
2. Cada tarea debe realizarse en una rama independiente.
3. Utilizá nombres descriptivos para las ramas:
   - feature/nombre para nuevas funcionalidades.
   - fix/nombre para corregir errores.
   - docs/nombre para modificar documentación.
4. Realizá commits pequeños y utilizá mensajes claros.
5. Cada cambio debe enviarse mediante un pull request.
6. Los pull requests necesitan al menos una aprobación antes de fusionarse.
7. Después de fusionar el pull request, eliminá la rama utilizada.

## Antes de abrir un pull request

- Probá el sitio en el navegador.
- Comprobá que los enlaces funcionen.
- Revisá la consola del navegador en busca de errores.
- Verificá que los cambios no afecten otras páginas.
- No subas contraseñas, claves ni archivos personales.
- Vinculá el issue relacionado utilizando Closes #n.

## Organización del código

- Los estilos generales se encuentran en css/style.css.
- Los archivos JavaScript se guardan dentro de js/.
- Las páginas HTML se ubican en la carpeta principal.
- La documentación y las capturas se guardan en docs/.

## Comunicación

Si necesitás modificar un archivo que también está utilizando otro integrante, avisá antes de realizar los cambios.

Si encontrás un error, creá un issue y explicá cómo reproducirlo.

## Flujo de trabajo

TecnoStore utiliza GitHub Flow.

- `main` es la rama principal y debe mantenerse estable.
- Cada tarea se desarrolla en una rama independiente.
- Las ramas se crean desde `main`.
- Los cambios se incorporan mediante pull requests.
- Antes de fusionar, se revisan las modificaciones.
- Una vez fusionado el pull request, se elimina la rama temporal.
- No se realizan cambios directamente sobre `main`.
- Se respetan las reglas de protección establecidas para la rama principal.