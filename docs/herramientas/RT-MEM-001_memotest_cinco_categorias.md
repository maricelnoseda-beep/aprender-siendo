```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto)
ID: RT-MEM-001 v1.6
FECHA: 2026-12-22
REFIERE A: APR-MEM-002 (v0.1.5-volumen-prueba); PAU-MEM-001 v1.0; RT-MEM-001-R v1.3 (sobre la v0.1.4-prueba); RT-MEM-001-R v1.2 (sobre la v0.1.3-prueba); RT-MEM-001-R v1.1; RT-MEM-001-R v1.0 y su Anexo A (control clínico 2); FEC-017 v0.2 (Memotest de las cinco categorías); D1 de la supervisora (2026-12-01, 3 a 12 años); FEC-014 v0.2 (D4, escala 0–3); FEC-015 v0.3 (D7, D8; REQ-CLI-EXP-21 y 22); FEC-016 v0.3 (5.13)
```

# RT-MEM-001 · Memotest de las cinco categorías (nombre de trabajo)

**Estado (v1.6).** APR-MEM-002 (2026-12-22): aprobación clínica de la v0.1.5-volumen-prueba, que reemplaza a la v0.1.5 como única versión en uso. Aprobación técnica pendiente: ver la Parte H.

**Estado (v1.5).** Prototipo v0.1.5-prueba con B5 de RT-MEM-001-R v1.3 corregido: ver la Parte G.

**Estado (v1.4).** Prototipo v0.1.4-prueba con RT-MEM-001-R v1.2 aplicado (B4, piso de E.1-1, E.1-2): ver la Parte F.

**Estado (v1.1).** Prototipo v0.1.1-prueba con la respuesta de PSP-SR aplicada: ver la Parte C. Las Partes A y B quedan como estaban en v1.0, como registro.

**Estado (v1.0).** Prototipo v0.1.0-prueba armado en el entorno de prueba, con datos sintéticos y el banco de la FEC-017 v0.2 sin validar. Este documento no es un registro de aprobación (Contexto §4). Nada sale del entorno de prueba sin las dos aprobaciones sobre la misma versión.

---

## Parte A · Para la supervisora (sin lenguaje técnico)

**Qué hay para probar.** Un archivo que se abre con doble clic: `descargas/AprenderSiendo_Memotest_cinco_categorias_prueba.html`. Tiene los cinco memotest (profesiones, comidas, deportes, animales y colores), las tres formas de jugar (dibujo y dibujo, dibujo y palabra, palabra y palabra), los tres grados, la letra MAYÚSCULA o minúscula, el álbum de figuritas y, para la persona adulta, el registro de la sesión.

**Qué cambia para quien juega.**
- Elige un memotest y una forma de jugar. No ve grados, Estaciones, puntajes, giros ni tiempo.
- En Fácil e Intermedio mira todas las cartas y las tapa cuando toca «Ya miré». En Difícil puede pedir «Mirar todas».
- Si dos cartas no son pareja, quedan a la vista hasta que toca «Seguir» u otra carta. Nunca se tapan solas.
- La pista se ofrece solo cuando se olvidó de una carta que ya había visto. Se ofrece con un botón; nunca se impone.
- Nada suena solo: cada texto y cada carta tienen su parlante.
- Al terminar ve todas las parejas con su nombre y suma una figurita al álbum, con cualquier resultado.

**Qué riesgos se controlan.** Ningún texto promete mejorar la memoria. Las palabras de colores se escriben siempre en azul oscuro de la marca, nunca en otro color. Los tableros de colores de Fácil e Intermedio no juntan los colores que se confunden con daltonismo. En profesiones hay tantas formas femeninas como masculinas y al menos una profesión que rompe el estereotipo. Los dibujos son propios y no usan la imagen de referencia.

**Lo que necesito que decidas** (además de P2 a P7 de la FEC):
1. Si dejamos afuera «equitación». La ficha excluye los deportes con animales, pero la lista de Difícil la incluye. Por ahora queda afuera.
2. Si «cartera» queda afuera como forma femenina de «cartero» (también es un bolso). Por ahora el juego usa solo «cartero».
3. Los dibujos de hoy son bocetos hechos por mí en código, para probar el juego. Las láminas finales las tiene que hacer una persona que ilustre, con cesión de derechos (falta contrato).

---

## Parte B · Revisión técnica para PSP-SR

### B.1 Viabilidad

[Seguro] Viable sin modelo de lenguaje. Todo (armado de tableros, errores, pistas, ajuste de grado y registro) es código determinista (T11, DEV-IA §1 y §4). Costo de operación en IA: cero.

### B.2 Arquitectura

- **Herramienta aislada** como las anteriores (ADR-009): `app/herramientas/memotest/` con `memotest.html` (motor, dibujos e interfaz), `banco.json`, `modulo.json` y `laminas.json`. Corre como archivo suelto o dentro de un marco aislado (iframe sin acceso a la app ni a sus datos) que devuelve por mensaje solo el registro mínimo por tablero.
- **Banco generado**: `scripts/memotest_generar.py` pasa a datos las listas y textos de la FEC-017 tal cual. CI (integración continua: las pruebas que corren solas con cada cambio) verifica que el banco versionado sea exactamente el que genera el script.
- **Un solo componente para 5 × 3 × 3.** Categoría, modo y grado son parámetros del mismo motor (`Motor.armarTablero`). El modo define qué cara tiene cada carta (`ii`: dibujo y dibujo; `ip`: dibujo y palabra; `pp`: palabra y palabra). El grado define pares, mirar antes, semejanza y grilla desde `modulo.json` (5.2). Reutiliza la mecánica de «Los tres cerditos» (tapado con «Ya miré», D4) y el audio y la letra de FEC-015 (D7, D8).
- **Integración al portal**: igual que Chef en Acción, después del registro de aprobación (no se toca el núcleo ahora).

### B.3 Cómo se arma y se valida cada tablero (CI)

`Motor.validarTablero` se corre en CI sobre **8.000 tableros** (3 rutas × modos y grados publicados × 5 categorías × 2 letras × 40 semillas). Hoy: 0 fallas.

| Regla | Cómo se comprueba |
| --- | --- |
| Una sola categoría (REQ-05) | Todos los elementos del tablero tienen la categoría del tablero |
| Una imagen válida por palabra en `ip` (REQ-05) | Ningún elemento ni palabra se repite |
| Cada palabra dos veces en `pp` (REQ-05) | Conteo por texto de carta |
| Un solo tipo de letra (REQ-05, 12) | Cada palabra es exactamente su forma en la letra del tablero; la letra se fija al armar el tablero |
| Género en profesiones (REQ-14) | Igual cantidad de formas femeninas y masculinas; epicenas aparte y dibujadas alternando; al menos una contraestereotipada; dibujo del mismo género que la palabra; las dos formas en el banco |
| Deportes (REQ-14, 5.7) | Mujeres y varones alternados; en Intermedio y Difícil, al menos un deporte adaptado |
| Colores (REQ-15) | Ningún par prohibido en Fácil e Intermedio; simulación de daltonismo en `scripts/memotest_daltonismo.py` |
| Tinta de las palabras de color (REQ-16) | La palabra se pinta siempre con #102F54 (regla de estilo fija y prueba de punta a punta que mide el color en pantalla) |
| Fácil sin parecidos; Difícil con parecidos (REQ-01, 5.2) | Fácil rechaza dos elementos del mismo grupo de parecidos; Difícil exige al menos un grupo completo |
| Sin repetir el tablero anterior (5.2) | Firma del tablero (elementos y posiciones) distinta de la anterior |

### B.4 «Seguir» sin tapado automático y errores de memoria

- No existe ningún temporizador que tape cartas. Dos cartas que no son pareja quedan a la vista hasta «Seguir» o hasta tocar otra carta (REQ-06). La prueba de punta a punta espera 2,5 s sin tocar nada y verifica que siguen a la vista (caso 4).
- Cada carta guarda si ya se vio **durante el juego**. Mirar al inicio («Ya miré») y «Mirar todas» no cuentan como haberla visto (pregunta T7).
- **Error** (5.15): al dar vuelta la segunda carta sin formar pareja, hay error si (a) la pareja de la primera carta ya se había visto, o (b) la segunda carta ya se conocía. Dar vuelta cartas nuevas no es error (REQ-09, caso 5). El tipo es `ortografico` (solo `pp` Difícil con vecinos), `semejanza` (solo Difícil con elementos parecidos) o `memoria`.
- **Pistas** (5.3): cada error suma a una racha que se corta al encontrar una pareja. Racha 1 → se ofrece nivel 1; 2 → nivel 2 (se iluminan las filas de la pareja); 3 → nivel 3 (el juego muestra la pareja; con «Seguir» se tapa y la persona la da vuelta). «Mirar todas» en Difícil registra nivel 2.
- **Ajuste de grado** (5.15, P6): por tablero, dentro de cada modo y categoría; ventana 5, mínimo 3; sube con 4 de 5 logrados sin apoyo y con pocos errores; baja con 3 demostraciones seguidas; un paso por sesión; el tiempo no cuenta; piso en Fácil.

### B.5 Banco de láminas (sección 0)

- **Hoy (entorno de prueba):** 138 láminas de relleno, una por elemento, dibujadas de cero en código por DEV-IA: vectoriales planas, contorno tinta, una sombra plana, sin degradados ni fondo. Profesiones y deportes se dibujan con variantes de género, 5 tonos de piel y discapacidad (silla de ruedas, audífono, prótesis, bastón). Sin IA generativa, sin imágenes de terceros, sin marcas ni escudos. [Seguro] La imagen de referencia **no llegó** a este proyecto y no se usó.
- **Registro por lámina (00e):** `laminas.json` con autoría, fecha, herramienta (ninguna), cesión y revisión de parecido (pendiente).
- **Viable para el paquete de revisión:** las 138 actuales sirven para probar la mecánica. [Probable] No alcanzan la calidad de la pauta 0.3: para el paquete de revisión hacen falta láminas de quien ilustre. Cálculo: 138 elementos, más las variantes de género de profesiones (22 con dos formas) y deportes (29), ≈ 190 láminas. [Suposición] 100 a 160 horas de ilustración, más la revisión de parecido por otra persona.
- **Prueba en escala de grises (0.3):** requiere una persona adulta ajena al proyecto; queda pendiente.

### B.6 Trazabilidad

| Requisito | Estado | Dónde |
| --- | --- | --- |
| 00a | Cumple en prueba | Láminas en código; CI busca recursos externos e imágenes incrustadas (cero) |
| 00b | No aplica hoy | Sin IA generativa; queda la revisión de parecido humana |
| 00c, 00d | Cumple | Remeras lisas, sin escudos ni envases; pictogramas propios; CI busca el nombre del banco de pictogramas (cero) |
| 00e | Parcial | `laminas.json`; falta revisión de parecido y contrato de cesión |
| 01 | Cumple | `modulo.json` › `variables_de_grado`; prueba en CI |
| 02, 25 | Cumple | Catálogo con los cinco abiertos; disponibilidad por ruta de 5.10 |
| 03, 07 | Cumple | Prueba de punta a punta: sin Estación, grado, giros, errores ni puntaje en pantallas de quien juega |
| 04 | Cumple | Texto profesional y declaración B en la ficha; CI rechaza «mejora la memoria» |
| 05 | Cumple | B.3 |
| 06, 08, 09, 10 | Cumple | B.4; casos 4 a 7 |
| 11 | Cumple | Parlante de 44 × 44 px en cada texto y carta; nada suena solo |
| 12 | Cumple | Letra fija por tablero; el cambio rige desde el siguiente (caso 3); tildes y ñ en mayúscula |
| 13 | Cumple | Caso 12 |
| 14, 15, 16 | Cumple | B.3; casos 8 a 10 |
| 17 | Cumple | Figurita por tablero terminado; álbum sin contadores |
| 18, 19 | Cumple con observación | Sin rótulos de comida; equitación fuera (T3) |
| 20, 21 | Cumple en prueba | Registro de la sesión: lo que ve la familia y lo que ve el profesional, con la leyenda 7.1 |
| 22 | Cumple | CI busca las palabras prohibidas |
| 23 | Cumple | B.4 |
| 24 | Cumple | Ficha completa en `modulo.json` |

Pruebas: `tests/memotest.test.js` (37.735 verificaciones) y `tests/memotest.e2e.js` (100 tableros jugados con clics en las tres rutas; 725 verificaciones).

### B.7 Costo y plazo

- Prototipo y pruebas: hechos (1 jornada).
- Ajustes después de tu respuesta: 1 a 2 jornadas.
- Integración al portal después del registro de aprobación: 2 a 3 jornadas.
- Láminas finales: fuera de DEV-IA (B.5).
- Costo de IA en operación: ninguno.

### B.8 Preguntas para PSP-SR

- **T1. Formas alternas.** La FEC nombra una forma por profesión. Completé la otra: médico, bombero, maestra, pintor, granjera, veterinario, panadera, carpintero, enfermera, peluquera, jardinero, mecánico, cocinera, plomero, arquitecto, fotógrafa, programador, bibliotecaria, albañil, científico, fonoaudióloga. ¿Las validás?
- **T2. «cartera».** Tiene otro significado frecuente (bolso). La dejé afuera; «cartero» se muestra solo en masculino. ¿Se queda así o se cambia la profesión?
- **T3. Equitación.** 5.7 y REQ-19 excluyen deportes con animales, pero la tabla de Difícil la propone. Quedó afuera; Difícil de deportes tiene 9 elementos.
- **T4. Contraestereotipadas en Difícil.** Ninguna profesión de la lista de Difícil está marcada. Hoy cada tablero de Difícil incluye el grupo médica–enfermero–dentista para tener «enfermero». ¿Marcás otras de Difícil?
- **T5. Faltan elementos.** Colores tiene 6, 6 y 16 (8 pares) y deportes Difícil 9; la FEC pide 10 por grado. Además, Intermedio de colores con 6 pares no se puede armar solo con su lista sin juntar verde y marrón: el prototipo completa con colores de Fácil. ¿Ampliás la lista o aceptás el relleno? Quedaron afuera repartidora, avestruz, águila, pasa, pasta, pavo y lobo («si se suma»).
- **T6. Daltonismo.** Los tonos de los colores los propuse yo. La simulación da rojo–marrón casi iguales con protanopía (diferencia 3,8; lo prohibí de forma provisoria, rige lo más restrictivo). Los demás pares quedan por encima de 16. ¿Qué umbral se acepta? Detalle: `python3 scripts/memotest_daltonismo.py`.
- **T7. Definición de error.** ¿Aceptás B.4: cuenta también dar vuelta una carta ya conocida que no era; mirar al inicio no cuenta como haber visto; semejanza y ortográfico suman a la racha de pistas; la racha se corta al encontrar pareja?
- **T8. Nivel 2.** ¿Se iluminan las filas de las dos cartas de la pareja olvidada (como está) o solo la fila de la carta que falta?
- **T9. Rótulos que la FEC no trae.** Tomé de FEC-015 ya validados: Escuchar, Volver, Empezar, Pedir una pista, Jugar otra vez, Para jugar fuera de la pantalla. Provisorios míos: «Mi álbum», «Elegí un memotest.», «¿Cómo querés jugar?», «Carta», «Carta tapada», «Una figurita nueva para tu álbum.» y «Persona adulta». ¿Los validás o los reemplazás?
- **T10. Disposición.** Entendí «grilla ordenada» como grilla regular con las cartas mezcladas en cada tablero (si no se mezclan, las parejas quedan juntas). ¿Correcto? En 6–8, Difícil de 6 pares usa 3 × 4.
- **T11. Discapacidad y deporte adaptado.** En profesiones, una persona por tablero se dibuja con silla de ruedas, audífono, prótesis o bastón, al azar. En deportes de Intermedio (la lista no tiene adaptados) se dibuja a una persona con prótesis en un deporte del tablero. ¿Te sirve así?
- **T12. Contar y cierre por tiempo.** M07-1 y T08 necesitan textos que la FEC no trae. No están en el prototipo.
- **T13. Lector de pantalla.** Una carta de palabra boca arriba se anuncia con su palabra (como leerla). ¿Lo tomamos como acceso o como audio de la palabra (REQ-13)?

*DEV-IA · Portal Especializado en Psicopedagogía Moderna · Bajo supervisión clínica de la Lic. Maricel Guadalupe Noseda, Mat. 101, Provincia del Neuquén. Este documento no es un registro de aprobación.*

---

## Parte C · Cambios de la v0.1.1-prueba (respuesta RT-MEM-001-R v1.0 y Anexo A)

### C.1 Para la supervisora, en pocas palabras

[Seguro] Se aplicó todo lo que pidió PSP-SR en su respuesta y en el control del archivo:
- Las palabras ya no se cortan en dos renglones en ningún tamaño de pantalla (era la observación que frenaba la revisión).
- Las frases corregidas: «Todos son animales», «Cuando quieras, tocá "Ya miré"», y la pantalla de la persona adulta explica cada forma de jugar con palabras simples.
- Se puede pedir una pista en cualquier momento; volver a mirar una carta conocida ya no cuenta como error.
- Después de cada tablero se puede «Contar» qué ayudó, y al llegar al tiempo de la sesión el juego cierra con suavidad.
- El registro de cada tablero ya no sale del juego hacia cualquier página: solo lo recibe el portal.

### C.2 Respuestas T1–T13 aplicadas

| Punto | Qué se hizo | Dónde se verifica |
| --- | --- | --- |
| T1 | Formas alternas validadas; rotan entre sesiones (ya lo hacía el armado) | `tests/memotest.test.js`, REQ-14 |
| T2 | Panadero/a pasa a Fácil; cartero sale; repartidor/a en Intermedio con boceto propio (bolso y caja) | prueba «T2» |
| T3 | Equitación fuera; deportes de Difícil nuevos (maratón, béisbol, bochas…) con bocetos; parecidos atletismo–maratón–triatlón y softbol–béisbol | 8.000 tableros |
| T4 | La contraestereotipada se cumple también con una epicena dibujada en contraestereotipo (electricista mujer) | validación REQ-14 |
| T5 | Pavo, lobo (sin amenaza), avestruz y águila con bocetos; parecidos ñandú–avestruz y cóndor–águila; vecinos pavo–pato y lobo–loro | prueba «T5» y «T7» |
| T6 | Umbral ΔE ≥ 16 en CI con la métrica declarada; rojo–marrón prohibido | `scripts/memotest_daltonismo.py`, informe INF-MEM-DALT-001 |
| T7 | Errores: memoria, semejanza y ortográfico solo con información previa; `carta_conocida` aparte, sin racha ni pistas | pruebas «T7» |
| T8 | Nivel 2: solo la fila de la carta que falta | prueba «T8» |
| Pista | «Pedir una pista» siempre a la vista; sin error previo empieza en nivel 1 y cuenta como apoyo | prueba y e2e |
| T11 | El tipo de discapacidad rota entre los tableros de la sesión y nunca va en un distractor parecido | prueba «T11» y validación de cada tablero |
| T12 | «Contar» opcional con pictogramas y respuestas cerradas; cierre suave por tiempo de la ruta; en 3–5 sigue solo con la persona adulta | e2e |
| T13 | Ajuste «Uso con lector de pantalla»: `ip` y `pp` se registran `resuelto_con_audio`; la ficha lo declara; sin detección automática | prueba «T13» y e2e |

### C.3 Observaciones del Anexo A

| Obs. | Qué se hizo |
| --- | --- |
| O3 (bloqueante, REQ-CLI-MEM-26) | Ninguna palabra se corta: la letra se achica hasta 16 px; si no entra, las cartas se agrandan (el tablero pasa a menos columnas, con las mismas cartas). Prueba automática con «medialuna», «fonoaudiólogo» y «programadora» en 360 px, mayúscula y minúscula. |
| O1 | Frase de cierre completa por categoría, sin armarla. |
| O2 | «Mirá las cartas. Cuando quieras, tocá "Ya miré".» |
| O4 | Oso–mono declarados parecidos (no van juntos en Fácil). Revisión de Fácil en grises: INF-MEM-GRIS-001. |
| O5 | Columna «Qué se practica» con las tres frases simples; los códigos quedan en la vista profesional. |
| O6 | «Sesión de 20 min» cuando los dos números son iguales. |
| O7 | En el cierre el parlante va debajo de la palabra. |
| O8 | Nivel 2: «Mirá la fila que se ilumina.» |
| O9 | La carta de dibujo boca arriba se anuncia «Carta 3. Dibujo: vaca». |
| O10 (decisión técnica) | Se eliminó todo envío con destino abierto. El juego solo manda datos a la página que lo contiene si esa página es del mismo origen que el juego (el portal). Si no se puede confirmar el origen (archivo suelto, otro sitio), no manda nada. Una prueba en CI impide volver a usar el destino «*». Se informa al responsable técnico (a designar). [Probable] Otras herramientas del portal todavía usan destino abierto; propongo corregirlas en una tarea aparte. |

### C.4 Preguntas nuevas para PSP-SR

1. **Palabras largas en celular (O3).** [Seguro] En 360 px, un tablero de Difícil con «FONOAUDIÓLOGO» en mayúscula solo entra a 16 px en **una columna** (cartas apaisadas, 16 cartas una debajo de otra). Las opciones son: (a) aceptarlo así; (b) bajar el mínimo a 15 px solo en tableros de 4 columnas; (c) que en Difícil `pp` de celular la grilla sea de 2 columnas y las palabras de 12 letras o más no entren en tableros de 4×4. ¿Cuál preferís?
2. **Luminosidad en Fácil (5.9).** [Seguro] El par de colores de Fácil con menos diferencia de claridad es rojo–azul (ΔL* 10,6). ¿Qué mínimo de ΔL* pedís? Con ese número lo sumo a la validación de cada tablero.
3. **Grises (O4).** [Probable] En la revisión en grises, «policía» y «piloto» de Fácil quedan oscuros y con gorra; los distingue el avión y la placa. ¿Los declarás parecidos hasta las láminas finales, como oso–mono?
4. **Cierre suave en 6–12.** [Suposición] Después de «Terminar», en 6–8 y 9–12 se vuelve a los memotest sin otro aviso en esa sesión; en 3–5 hace falta la persona adulta. ¿Está bien así o en 6–12 también tiene que confirmar el adulto?

### C.5 Archivos para el control clínico 2

- `AprenderSiendo_Memotest_cinco_categorias_prueba.html` (v0.1.1-prueba, se abre sin conexión).
- `banco.json` y `laminas.json` regenerados; `modulo.json`.
- `Informe_daltonismo_memotest` (HTML y Markdown) y `Revision_grises_Facil_memotest.html`.
- Pruebas: 37.000+ verificaciones con 8.000 tableros y 100+ tableros jugados con clics en el navegador.

---

## Parte D · v0.1.2-prueba (reenvío de RT-MEM-001-R v1.1, 2026-12-21)

[Seguro] El 2026-12-21 se volvió a mandar el mismo archivo v0.1.1 (SHA e4c30b45…): no era una versión nueva. Esta es la v0.1.2.

| Punto | Causa | Qué se hizo | Prueba |
| --- | --- | --- | --- |
| B1 (bloqueante, REQ-CLI-MEM-27) | En la v0.1.1 la cantidad de columnas se calculaba con las palabras **que estaban a la vista**. En Difícil todas empiezan tapadas: al dar vuelta una palabra larga, la grilla pasaba a menos columnas y las cartas cambiaban de lugar. | Columnas y tamaño de letra se deciden **una sola vez por tablero**, midiendo todas sus palabras aunque estén tapadas. Todo el tablero usa la misma medida de letra (16 px como mínimo). Dar vuelta cartas no mueve nada. Solo se recalcula si cambia el ancho de la pantalla (por ejemplo, al girar el celular). | e2e en 360 px, mayúscula y minúscula: posición y tamaño de las 16 cartas iguales antes y después de dar vuelta dos cartas y tocar «Seguir». |
| B2 (fila del nivel 2) | La fila se calculaba con las columnas del diseño de computadora; en el celular, con menos columnas, se iluminaba otra fila. | La fila se calcula con las columnas que se ven en pantalla, y solo la de la carta que falta. | e2e en 360 px: las cartas iluminadas están a la altura de la carta que falta. |
| B3 (pares parecidos en Fácil) | — | [Suposición] RT-MEM-001-R v1.1 no llegó a este proyecto. Apliqué lo más restrictivo: policía–piloto pasan a ser parecidos (como oso–mono), así no salen juntos en Fácil. Se mantiene la regla «Fácil sin parecidos», validada en 8.000 tableros. | `tests/memotest.test.js` |

**Pedido.** Para cerrar B3 tal como lo pide RT-MEM-001-R v1.1, necesito ese documento: si la lista de pares es otra, la cambio en el generador el mismo día.

---

## Parte E · v0.1.3-prueba (RT-MEM-001-R v1.1 completo)

La v0.1.2 se hizo solo con el reenvío, sin el texto de RT-MEM-001-R v1.1. Con el documento completo se revisó y quedaban cosas por hacer. Esta versión es la que va al control clínico 2.

| Punto | Qué pedía | Qué se hizo | Prueba |
| --- | --- | --- | --- |
| B1 · REQ-CLI-MEM-27 | Disposición fija con todas las palabras; tablero entero en la pantalla sin desplazamiento | Antes de armar el tablero se elige la disposición entre tres: la grilla del grado con cartas cuadradas, la misma grilla con cartas apaisadas (palabra y parlante al costado) o dos columnas apaisadas. Solo valen las que entran en la pantalla y respetan el tamaño mínimo de carta de la ruta. Gana la que deja entrar más palabras del grado. No cambia en todo el tablero (dar vuelta, «Mirar todas», pistas, «Seguir», cambio de letra, girar el celular). La pareja encontrada se marca sin cambiar el tamaño de la carta. El texto de arriba reserva el lugar del más largo, así el tablero no se corre. Al empezar, la vista se acomoda para que el tablero entero quede en pantalla. | e2e con celular emulado de 360, 375 y 390 px, `pp` e `ip` Difícil, mayúscula y minúscula: la posición y el tamaño de cada carta no cambian al dar vuelta cada carta, con «Mirar todas» ni con «Seguir»; alto del tablero ≤ alto de la pantalla; ninguna palabra cortada ni por debajo de 16 px. |
| B1 · opción (c) modificada | Solo palabras que entran enteras a 16 px; marca `palabras_limitadas_por_pantalla`; sugerencia para el adulto | El tablero se arma solo con palabras que entran en la disposición elegida (en profesiones, las dos formas). Si alguna del grado quedó afuera, el tablero se marca, el registro lo guarda y la vista profesional lo muestra en la columna «Palabras limitadas por pantalla». Debajo del tablero, en letra de persona adulta: «En el celular de costado entran palabras más largas.» | e2e: en 360 px no aparecen FONOAUDIÓLOGO, PROGRAMADOR ni BIBLIOTECARIO, el tablero queda marcado y se ve la sugerencia; en computadora entran todas y no se marca. |
| B2 | Fila del nivel 2 con la disposición que se ve | Se calcula con las columnas de la disposición del tablero. | e2e en 360 px. |
| B3 | Policía–piloto parecidos; chef–panadero y pan–papa parecidos solo en Fácil; ΔL* ≥ 10 en Fácil | Policía–piloto en el grupo de parecidos. Chef–panadero y pan–papa en una lista aparte (`parecidos_boceto_facil`) que solo rige en Fácil: en Intermedio y Difícil pueden ir juntos. Cada tablero de colores de Fácil se rechaza si dos colores difieren menos de ΔL* 10 (el set actual cumple: mínimo 10,6). | `tests/memotest.test.js` (8.000 tableros más casos armados a propósito). |
| C.4-4 | Cierre suave en 6–12 sin confirmación | Ya estaba así. | e2e. |

### E.1 Preguntas para PSP-SR

1. **Profesiones de Difícil en celular angosto.** [Seguro] En 360 px y en MAYÚSCULA, de las palabras de profesiones de Difícil solo entra ALBAÑIL/ALBAÑILA a 16 px. Para que el tablero tenga sus 6 u 8 profesiones, se completa con profesiones de Intermedio y Fácil que entran, y queda anotado como relleno de otro grado (además de la marca de palabras limitadas). Es lo mismo que ya pasa en Difícil con los grupos de parecidos, pero acá es más. RT-MEM-001-R v1.1 dice «siempre de la lista de su grado». ¿Lo aceptás así, o preferís que en esos celulares «Palabra y palabra» y «Dibujo y palabra» de profesiones en Difícil no se ofrezcan en mayúscula (y la sugerencia diga de girar el celular o usar minúscula)?
2. **Celulares de 320 px** (modelos viejos). [Seguro] A ese ancho muchos tableros de Difícil no se pueden armar con palabras que entran a 16 px. Hoy, como último recurso, se arma igual y la palabra puede no entrar entera. ¿Fijamos 360 px como ancho mínimo del juego y, por debajo, se pide girar el celular?
3. **Alto de pantalla.** [Probable] En celulares bajos (667 px) el tablero entero entra, pero la consigna de arriba y los botones de abajo («Seguir», «Pedir una pista») pueden quedar fuera de la vista y hay que desplazarse para tocarlos. El tablero no se mueve. ¿Te alcanza así o pedís que los botones queden siempre fijos abajo?

---

## Parte F · v0.1.4-prueba (RT-MEM-001-R v1.2, sección 4)

### F.1 Para la supervisora, en pocas palabras

- [Seguro] En el celular, «Seguir» y «Pedir una pista» quedan siempre fijos abajo, a la vista junto con el tablero entero, sin tapar ninguna carta. El tablero no se corre en todo el juego. «Volver» pasó arriba, a la derecha.
- [Seguro] Un tablero solo se completa con palabras de otro grado si al menos la mitad de las parejas son de su grado. Si no llega, esa opción no se ofrece en ese celular y la persona adulta lee: «De costado o en minúscula entran estas palabras.» «Dibujo y dibujo» se ofrece siempre.
- [Seguro] En pantallas de menos de 360 px de ancho solo se ofrece «Dibujo y dibujo», con la sugerencia de poner el celular de costado. Ya no existe el «último recurso»: nunca se muestra una palabra cortada.

### F.2 Qué se hizo y cómo se prueba

| Punto | Qué se hizo | Prueba |
| --- | --- | --- |
| B4 / E.1-3 | Los botones del juego van en una barra fija abajo (72 px como máximo, medido). La disposición del tablero se elige reservando ese lugar: el tablero entra en el alto de la pantalla menos la barra. Al empezar, la vista se acomoda para que el tablero quede entero por encima de la barra; la consigna puede quedar fuera de la vista. | e2e con celular emulado de 360×740, 375×667 y 390×844; Difícil e Intermedio; `pp` e `ip`; mayúscula y minúscula. En cada carta que se da vuelta y en cada «Seguir»: el borde de abajo de «Seguir» y de «Pedir una pista» queda dentro de la pantalla, el tablero termina antes de la barra y su borde de arriba no cambia. |
| E.1-1 (1) piso | Cada tablero anota su relleno por pantalla (palabras de otro grado puestas porque las del grado no entran). La validación rechaza el tablero si ese relleno es más de la mitad de las parejas. La cantidad de pares del grado y los grupos de parecidos y vecinos no cambian. | `tests/memotest.test.js`: un tablero con más de la mitad de relleno se rechaza; con casi ninguna palabra que entra, no se arma. e2e: en los tableros armados en celular el relleno nunca pasa de la mitad. |
| E.1-1 (2) no se ofrece | Antes de mostrar los modos se prueba, para ese celular, si cada combinación (categoría, modo, grado, letra) se puede armar. Si no, el botón queda apagado y aparece el texto para la persona adulta. | e2e en 360×740: profesiones Intermedio en mayúscula no ofrece «Dibujo y palabra» ni «Palabra y palabra» y muestra el texto; en minúscula sí se ofrecen; tocar el botón apagado no arma tablero. |
| E.1-2 | 360 px es el ancho mínimo. Por debajo solo «Dibujo y dibujo», con «En el celular de costado entran palabras más largas.» Se sacó el armado de último recurso. | e2e en 320×640: solo «Dibujo y dibujo» habilitado, con la sugerencia; `ip` y `pp` no arman tablero; «Dibujo y dibujo» Difícil entra entero. |

[Seguro] Qué deja de ofrecerse hoy, medido con el banco actual: en 360×740, solo «Dibujo y palabra» y «Palabra y palabra» de profesiones Intermedio en mayúscula (rutas 6–8 y 9–12). En 375 px o más, todo se ofrece. En 320 px, solo «Dibujo y dibujo».

[Suposición] Cuento como «relleno» del piso solo las palabras de otro grado que se ponen porque las del grado no entran en la pantalla. No cuento los integrantes de grupos de parecidos o vecinos que el propio grado trae (en Difícil, por diseño, ya vienen de otro grado) ni la excepción aceptada de colores en Intermedio. Si el piso tiene que contar también esos, en computadora varios tableros de Difícil (por ejemplo, comidas) dejarían de armarse.

### F.3 Preguntas para PSP-SR

1. **El piso de E.1-1.** ¿Confirmás la lectura de arriba (el piso cuenta solo el relleno por pantalla)?
2. **El mensaje de pareja en celulares bajos.** [Seguro] En Difícil, en 360×740 y en 375×667, el mensaje que sale debajo del tablero («¡Pareja!», «Miraste todas las letras.») queda detrás de la barra fija: el lector de pantalla lo anuncia, pero no se ve. ¿Lo dejamos así, o pedís que el mensaje vaya dentro de la barra, arriba de los botones? Esto último achica el lugar del tablero y puede hacer que más combinaciones no se ofrezcan en 360 px.

### F.4 Archivos

- HTML de la v0.1.4-prueba con su SHA-256, en el paquete y en la respuesta tipificada.
- Informes de daltonismo y de escala de grises regenerados (el banco no cambió salvo el texto nuevo para la persona adulta).

---

## Parte G · v0.1.5-prueba (RT-MEM-001-R v1.3, B5)

### G.1 Para la supervisora, en pocas palabras

- [Seguro] Los mensajes del juego («¡Pareja!», «Esas no van juntas…», las pistas) ahora salen dentro de la barra de abajo, arriba de los botones, con su parlante. Se ven siempre, junto con el tablero entero, y no tapan cartas.
- [Seguro] Como la barra es más alta, en celulares bajos (375 × 667) algunas formas de jugar de Difícil en la ruta 9–12 dejan de ofrecerse. Es lo que PSP-SR pidió: mejor menos opciones que una pista que no llega.

### G.2 Qué se hizo y cómo se prueba

| Punto | Qué se hizo | Prueba |
| --- | --- | --- |
| B5 | El mensaje y su parlante pasaron a la barra fija, arriba de los botones. Tienen reservados dos renglones desde el principio: la barra mide lo mismo con o sin mensaje (122 px medidos; se reservan 124). La disposición del tablero se elige con ese lugar ya reservado. | e2e en 360×740, 375×667 y 390×844; Difícil e Intermedio; `pp` e `ip`; mayúscula y minúscula. Para la pista de nivel 1, «sin pareja», «pareja» y cada mensaje que aparece al dar vuelta todas las cartas: en el centro del texto y del parlante no hay otro elemento encima, el texto entra entero en su lugar y ninguna carta se mueve al aparecer o cambiar el mensaje. Además, en 360 px, cada texto del juego (incluidos el nivel 2, la demostración y el aviso de cierre) entra en los dos renglones sin cambiar el alto de la barra. |
| F.3-1 | Confirmado por PSP-SR: el piso cuenta solo el relleno por pantalla. Sin cambios. | — |

[Seguro] Qué deja de ofrecerse hoy (rutas 3–5, 6–8 y 9–12, todas las categorías):

- 360 × 740: «Dibujo y palabra» y «Palabra y palabra» de profesiones Intermedio en mayúscula (6–8 y 9–12). Igual que en la v0.1.4.
- 375 × 667, solo ruta 9–12, Difícil: profesiones (`ip` y `pp`, mayúscula y minúscula), deportes (`ip` y `pp`, mayúscula), animales (`pp`, mayúscula) y colores (`ip` y `pp`, mayúscula). En todos aparece «De costado o en minúscula entran estas palabras.» para la persona adulta.
- 390 × 844 o más: se ofrece todo.

La causa en 375 × 667: con 8 parejas, las dos columnas de cartas apaisadas (las únicas donde entran las palabras largas) ya no caben en el alto que queda por encima de la barra, y en la grilla cuadrada entran menos de la mitad de las palabras del grado.

### G.3 Preguntas para PSP-SR

1. [Seguro] En 375 × 667, profesiones de Difícil no se ofrece ni en minúscula, así que la sugerencia «De costado o en minúscula entran estas palabras.» promete algo que en minúscula no pasa (de costado sí). ¿Mantenemos ese texto, o querés uno para cuando tampoco entra en minúscula (por ejemplo, solo «De costado entran estas palabras.»)? El texto es tuyo; yo solo lo muestro.

---

## Parte H · APR-MEM-002: versión con volumen en uso

**Para la supervisora, en una línea.** [Seguro] Aprobaste en lo clínico la versión con las láminas con volumen. Desde el 2026-12-22 es la única versión en uso y reemplaza a la v0.1.5. Falta la aprobación técnica; hasta entonces sigue solo en el entorno de prueba, con datos sintéticos.

| Qué | Dónde | Verificación |
| --- | --- | --- |
| Registro | `docs/herramientas/APR-MEM-002_memotest_v0.1.5-volumen.md` y `propuestas/APR-MEM-002_…` | Copia sin cambios |
| Archivo aprobado | `propuestas/AprenderSiendo_Memotest_cinco_categorias_v0.1.5-volumen-prueba.html`; en descargas, `AprenderSiendo_Memotest_cinco_categorias_prueba.html` (el nombre de la versión en uso); `Históricos/…_v0.1.5-volumen-prueba_2026-12-22.html` | [Seguro] SHA-256 `249ba0bec147a5c1705eaf5676ed0dd84dcbbda657740dd3022028e7574352d4` en las tres copias y en el adjunto del registro |
| Cómo se rearma | `python3 app/build.py --memotest --volumen` sobre el commit a388c32 o posteriores sin cambios en el memotest | [Seguro] Rearmado hoy: da el mismo SHA-256 |
| v0.1.5 (APR-MEM-001) | `Históricos/…_v0.1.5-prueba_2026-12-21.html` | Queda como registro; no está en uso |

El archivo aprobado no se modifica: el registro vale solo para esa huella. Cualquier cambio, incluido el de la sección 4 (tomate y manzana, láminas finales), es una versión nueva con registro nuevo.

**Limitaciones que registra APR-MEM-002 (sección 4), sin cambio pedido.** Láminas hechas en código, con el objeto que identifica a veces más chico que un tercio de la carta; tomate y manzana pueden salir juntos en Intermedio sin estar declarados parecidos; las de APR-MEM-001.

**Lo que falta.** Aprobación técnica sobre el SHA-256 `249ba0be…` (responsable técnico, a designar). Láminas finales y contrato de cesión (responsable del proyecto).

