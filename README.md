**Opción C — Proyecto propio**  
Steven Herrera · Diseño y Programación Web

Lazy MTG es un deck builder que permite crear perfiles locales, buscar cartas de Magic: The Gathering y construir mazos por perfil. Cada perfil puede crear, abrir, renombrar y eliminar sus mazos. 

## Cómo correrlo

Abrí la carpeta del proyecto en VS Code y ejecutá `index.html` con Live Server.
La búsqueda de cartas requiere conexión a internet.

## API y almacenamiento

El buscador usa el endpoint `/cards/search` de Scryfall y muestra hasta 12
resultados por búsqueda. Las búsquedas con resultados se guardan durante
10 minutos. Los perfiles y los mazos también se guardan en `localStorage`
y se recuperan al recargar la página.

## Reglas del mazo

- El mazo necesita al menos 60 cartas.
- Se permiten hasta cuatro copias de cada carta, salvo las tierras básicas.
- El editor permite sumar y quitar copias. También muestra el total y cuántas
  cartas faltan para completar el mazo.

## Uso de IA

Usé ChatGPT para proponer y revisar bloques de código,
y depurar la pérdida de foco al usar el teclado en el editor.

## Repositorio

https://github.com/HerreraStv/lazy-mtg