```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto)
ID: RT-ABC-001 v1.2 (v1.0 + Partes C y D)
FECHA: 2026-12-26
REFIERE A: FEC-018 v0.2, v0.3 y v0.4 (Letras que encajan, antes «El encastre del abecedario»); RT-ABC-001-R v1.0 y v1.1; decisiones D1 a D4 de la supervisora (2026-12-26); PAU-MEM-001 v1.0; APR-MEM-002; FEC-015 v0.3 (D7, D8; REQ-CLI-EXP-21 y 22); FEC-017 v0.2 (REQ-CLI-MEM-26 y 27)
```

# RT-ABC-001 · Letras que encajan (antes «El encastre del abecedario»)

**Estado v1.2.** Prototipo **v0.1.2-prueba** (huella SHA-256: `a86c0ba21e935ad562a9ab8e2ef1a056ada0d039c9db4b96df257b2e4d8455fa`), con la FEC-018 v0.4 y las observaciones O9 y O10 de RT-ABC-001-R v1.1. Lo nuevo está en la **Parte D**. La Parte C es la v1.1 y las Partes A y B son la v1.0, sin cambios, como historia. Este documento no es un registro de aprobación (Contexto §4).

## Parte D · v1.2: respuesta a RT-ABC-001-R v1.1 (FEC-018 v0.4)

```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto)
ID: RT-ABC-001 v1.2
FECHA: 2026-12-28
REFIERE A: RT-ABC-001-R v1.1 (O9, O10, §4, §5); FEC-018 v0.4 (D5, D6, REQ-CLI-ABC-22, caso 19); prototipo v0.1.2-prueba (SHA-256 a86c0ba21e935ad562a9ab8e2ef1a056ada0d039c9db4b96df257b2e4d8455fa)
```

### D.1 Para la supervisora (sin lenguaje técnico)

- Hay un archivo nuevo para probar: `descargas/AprenderSiendo_Letras_que_encajan_prueba.html` (versión 0.1.2). La anterior quedó en `descargas/Históricos/`.
- **La raya debajo de la primera letra ya no parece un guion.** Ahora queda justo debajo de la letra en los cuatro tipos de letra.
- **Dos pares de letras que se parecen en cursiva** ya no salen juntos en los grados fáciles: la g y la y en cursiva minúscula, y la G y la J en Cursiva mayúscula.
- **Si dice otro nombre del animal** (por ejemplo «rana» por el sapo), la ayuda invita a tocar el parlante para escuchar cómo se llama.
- **Lo que falta para usarlo con personas no se puede hacer desde el código:** grabar los sonidos de las letras con una voz real, que revise PSP-SR, y que una persona distinta de quien hizo las 13 láminas nuevas revise que no se parezcan a dibujos de otros. Ver D.4.

### D.2 Observaciones de RT-ABC-001-R v1.1

| Obs. | Qué hice | Cómo se prueba |
| --- | --- | --- |
| **O9** (REQ-22) | [Seguro] El subrayado ya no usa el subrayado de texto del navegador, que en cursiva seguía la caja de la letra y no su tinta. Ahora se mide la tinta real de la inicial (o de las dos letras de CH y LL) y se dibuja una raya de 3 px debajo de toda ella, 3 px por debajo de la línea de base. Vale para los cuatro tipos de letra, en Fácil de `ver`, al encajar en `oir`, en el ejemplo y en el cierre. En las letras que bajan (J, Z, j, g) la raya cruza el trazo que baja, como al subrayar a mano | En cada pantalla de cada tablero jugado, la raya empieza antes de la tinta de la inicial, termina después y no es más ancha que la letra. Captura 13: los cuatro tipos |
| **O10** | [Seguro] Agregué g–y a `parecidos_forma.cursiva` y G–J a `parecidos_forma.cursiva_mayuscula`. La lista de Cursiva mayúscula queda confirmada (§4.2) | Prueba del banco y 24 000 tableros: fuera de Difícil no salen juntas |
| §4.3 | [Seguro] `nombre_distinto` no cuenta para el «logrado» y se muestra en la vista profesional | Prueba del motor: un tablero con tres `nombre_distinto` y nada más sale logrado |
| §4.4 | [Seguro] La pista «Tocá el parlante para escuchar cómo se llama.» sale también después de un `nombre_distinto` aunque el animal sea A | Prueba de pantalla: R («rana») dos veces en el sapo da esa pista |
| §4.5 | Caso 19 con 27 piezas, como ya lo probaba la v0.1.1 | Capturas 09 a 12 |
| D5, D6 | Anotadas en la ficha del módulo como confirmadas el 2026-12-28 | — |

### D.3 Pruebas

Reglas y banco: 38 546 de 38 546 verificaciones. Pantalla de celular (360 × 640): 1 700 de 1 700, con 60 tableros jugados con toques y arrastres en los cuatro tipos de letra. El Memotest aprobado no cambió.

### D.4 Lo que pide §5 y DEV-IA no puede hacer solo

1. **Grabaciones de los sonidos (REQ-CLI-ABC-19).** [Seguro] DEV-IA no graba voces ni debe inventar audio con un modelo. Hacen falta 29 grabaciones: una por letra, con las continuas alargadas y las oclusivas (B, C, CH, D, G, K, P, Q, T, V) como pide 5.9. Las tiene que decir una persona y revisarlas PSP-SR. Del lado técnico está listo: cada letra ya tiene su lugar para el sonido (`sonido_tts`), y el cambio a grabaciones es reemplazar la voz del dispositivo por el archivo. Formato propuesto: MP3 mono de 44,1 kHz, de 0,5 a 1,5 s, sin silencio al principio, con el nombre `sonido_<letra>.mp3`. **Pregunta: ¿quién graba y con qué equipo?**
2. **Registro de las 13 láminas nuevas (O8, REQ-CLI-ABC-00d).** [Seguro] Las hizo DEV-IA en código (abeja, ballena, delfín, hipopótamo, iguana, koala, nutria, quirquincho, ratón, sapo, urraca, yacaré y zorro), sin imágenes de otros. La revisión de parecido la tiene que hacer una persona distinta de quien las hizo. Puedo armar la planilla del registro con lo técnico de cada lámina: quién la hizo, cómo, fecha, peso y la huella de su código. Falta saber **quién revisa el parecido**.

### D.5 Paquete

`descargas/Encastre_paquete_PSP-SR_v0.1.2/` (y su .zip): el archivo de prueba, su huella, esta RT, el banco y 13 capturas a 360 × 640 (la 13 es la nueva, el subrayado en los cuatro tipos).

---

## Parte C · v1.1: respuesta a RT-ABC-001-R v1.0 y decisiones de la supervisora (2026-12-26)

```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto)
ID: RT-ABC-001 v1.1
FECHA: 2026-12-26
REFIERE A: RT-ABC-001-R v1.0 (B1, B2, O1 a O8, §4, §5); FEC-018 v0.3; decisiones de la supervisora P4, P5, P6 y P8 (2026-12-26); prototipo v0.1.1-prueba (SHA-256 560eaabdebe68422a6ab0a0a926e68be655f680295cf83adaee20abb47ad9c57)
```

### C.1 Para la supervisora (sin lenguaje técnico)

- **El juego ahora se llama «Letras que encajan»** (tu elección de P8). El archivo para probar es `descargas/AprenderSiendo_Letras_que_encajan_prueba.html`. La versión anterior quedó en `descargas/Históricos/`.
- **Ya no está el botón «Pasó algo que me preocupa»** en ninguna pantalla, tampoco en «Contar» (lo pidió PSP-SR por la regla de la Beta 2).
- **Las letras entran enteras en su pieza** en los cuatro tipos de letra, también las que bajan de la línea, como la j, la g o la y en cursiva.
- **Cursiva en mayúscula o en minúscula** (tu respuesta a P4): la persona adulta elige entre MAYÚSCULA, minúscula, cursiva minúscula y Cursiva mayúscula. En cursiva mayúscula la pieza muestra la letra grande de cursiva (por ejemplo, «Ch») y el nombre empieza con mayúscula («Ballena»). [Suposición] Leí tu respuesta como «las dos opciones». Si quisiste decir otra cosa, se cambia en un paso.
- **El parlante dice el sonido** (P5) y **en «Escuchar el sonido» el nombre aparece al encajar** (P6). Las dos cosas ya funcionaban así; ahora están anotadas como decisión tuya.
- **El parlante del animal sigue a la vista después de encajar.** Ahora está siempre debajo del dibujo del animal, antes y después de encajar.
- Sigue siendo una prueba: voz del dispositivo, datos inventados y nada publicado. Para usarlo con personas hacen falta las dos aprobaciones sobre esta misma versión, y que los sonidos de las letras estén grabados.

### C.2 Observaciones de RT-ABC-001-R

| Obs. | Qué hice | Cómo se prueba |
| --- | --- | --- |
| **B1** | [Seguro] Saqué el botón de inicio y el de «Contar», la pantalla de recursos, el registro de eventos de riesgo y la línea «Eventos de riesgo registrados» de la vista profesional. El banco ya no trae `textos.riesgo`. El protocolo de riesgo del portal no vive dentro de este juego | Caso 16 nuevo, en las dos pruebas: ninguna pantalla (inicio, tablero, cierre, «Contar») muestra un botón de ayuda ni recursos de emergencia, y la función no existe |
| **B2** | [Seguro] La medida de cada letra sale de la tinta real que dibuja la tipografía, no del cuadro del texto. Cursiva minúscula al 40 % de la pieza y cursiva mayúscula al 38 %, con la misma línea de base para todas las letras; CH y LL de imprenta un poco más chicas. Los nombres en cursiva tienen más alto de renglón y más margen a los costados | Caso 19 en la prueba de pantalla: las 27 piezas (29 letras; W y X no tienen pieza, D4) en los cuatro tipos, a 360 × 640, con 6 px o más entre la tinta y el borde. Peor caso: Ñ mayúscula de imprenta 6,1 px; g, j, p, q de cursiva 8 px; G, J, Y, Z de cursiva mayúscula 6,3 px. En cada tablero jugado, cada letra a 4 px o más y cada nombre a 2 px o más del borde |
| **O1** (REQ-21) | [Seguro] El parlante del animal va debajo de su pieza, siempre en el mismo lugar. Al encajar, la letra ocupa el lugar de arriba y el parlante no se toca | En cada tablero, después de cada encaje: el parlante se ve entero (44 × 44 px o más, arriba de la barra) y, al tocarlo, dice el nombre |
| **O2** (REQ-21) | [Seguro] En «Escuchar el sonido» todas las piezas de animal tienen el mismo ancho, que nunca es menor que el que necesita «¿Cómo se llama?» en dos renglones. La franja y el nombre que la reemplaza tienen el mismo alto: al encajar nada se mueve ni cambia de tamaño | En cada pantalla: franja en 2 renglones o menos, mismo ancho, y la posición y el tamaño de cada pieza de animal iguales antes y después de cada encaje |
| **O3** | [Seguro] En «Escuchar el sonido» los animales de conocimiento B y C entran solo desde Difícil (`oir_conoc` por grado). Cada animal de la tabla de 5.5 tiene sus otros nombres. Si la letra elegida es la inicial de uno de ellos, el intento es `nombre_distinto` (se mira antes que `forma` y `sonido`). Si el animal donde se puso la letra es B o C, la pista de nivel 1 es «Tocá el parlante para escuchar cómo se llama.». Cocodrilo no está en el banco | Caso 20 en las dos pruebas (yacaré con la C: `nombre_distinto` y la pista nueva en el 2.º intento); P en urraca y R en sapo son `nombre_distinto`; 24 000 tableros sin B ni C en `oir` Fácil e Intermedio |
| **O4** | [Seguro] iguana–yacaré en `parecidos_lamina` | Ningún tablero los junta (24 000 armados) |
| **O5** | Sin cambios, como acordamos | — |
| **O6** | [Seguro] Hornero fuera del banco del encastre. La lámina del Memotest no se tocó | La prueba busca «hornero» en el banco y da cero; la lámina del Memotest sigue idéntica |
| **O7** | [Seguro] u–v sumado a los pares parecidos de cursiva | Prueba del banco |
| **O8** | Pendiente: el registro por lámina de las 13 nuevas, con revisión de parecido por otra persona, va antes del registro de aprobación | — |
| §4 | [Seguro] Saqué la marca «PROPUESTA DEV-IA» de los textos aceptados (pista 2, turno de la demostración, «Contar», cierre suave). Urraca anotada como la común de la Argentina | Prueba de textos |
| REQ-19 | [Seguro] Anotado en la ficha: la voz sintética solo se admite en el entorno de prueba; para producción, las oclusivas grabadas según 5.9 | — |

**Un arreglo que salió al probar.** [Seguro] Con muchas partidas jugadas, el armado podía trabarse: si las letras menos jugadas eran la I y la Y, siempre traía iguana y yacaré juntos y no encontraba tablero. Ahora suma solo letras compatibles con las que ya eligió. Se prueba con 3 600 historias de letras jugadas al azar.

### C.3 Decisiones de la supervisora (2026-12-26)

| | Decisión | Cómo quedó |
| --- | --- | --- |
| P4 | «cursiva mayuscula o minuscula» | Cuatro tipos de letra: MAYÚSCULA, minúscula, cursiva minúscula y Cursiva mayúscula. **Cambia lo que dice la FEC-018 v0.3 (solo minúscula cursiva).** Ver C.4, preguntas 1 y 2 |
| P5 | El parlante dice el sonido | Ya era así; el nombre de la letra sigue como opción del adulto |
| P6 | El nombre del animal aparece al encajar | Ya era así en «Escuchar el sonido» |
| P8 | «Letras que encajan» | Nombre en la ficha, el título, el encabezado y los archivos |

### C.4 Preguntas concretas para PSP-SR

1. **Cursiva mayúscula (P4).** [Suposición] La pieza muestra la mayúscula de cursiva con la segunda letra en minúscula en los dígrafos («Ch», «Ll»), y el nombre del animal empieza con mayúscula y sigue en minúscula («Ballena»), para que la pieza y el comienzo del nombre se vean iguales. ¿Lo confirmás, o el nombre va todo en mayúscula cursiva?
2. **Pares parecidos en cursiva mayúscula.** Propuesta de DEV-IA mirando la tipografía: M–N, U–V, P–R, O–Q, I–J y T–F. Rige solo para que no salgan juntas fuera de Difícil. ¿Confirmás la lista?
3. **`nombre_distinto` y el «logrado».** Hoy no cuenta como intento que no encajó para decidir si el tablero salió logrado (M10), porque la FEC dice que no es un error de letra y sonido. ¿Es así, o tiene que contar?
4. **Pista de nivel 1 para animales B y C.** La escala de apoyos sigue los intentos con la misma letra. Uso la pista nueva cuando el animal donde se puso la letra es B o C. ¿Está bien?
5. **Caso 19.** Dice «las 29 piezas». Son 27, porque W y X no tienen pieza (D4). ¿Corregís el caso en la FEC?

### C.5 Paquete

`descargas/Encastre_paquete_PSP-SR_v0.1.1/` (y su .zip): el archivo de prueba, esta RT, el banco, y las capturas a 360 × 640: las 27 piezas en los cuatro tipos de letra (09 a 12), «Escuchar el sonido» con 3 parejas antes y después de encajar una (02 y 03), cursiva minúscula con letras que bajan (04), cursiva mayúscula (05 y 06), caso 20 (07) y «Contar» sin botón de ayuda (08). Pruebas: reglas y banco 38 537 de 38 537 verificaciones; pantalla de celular 1 573 de 1 573 (60 tableros jugados con toques y arrastres, en los cuatro tipos de letra). El Memotest aprobado no cambió (huella 249ba0be…).

---

**Estado v1.0.** Prototipo **v0.1.0-prueba** (huella SHA-256 del archivo de prueba: `d3509e3cfc9b21edf9dff95b5fd089c48e48bb2b175b8f93842ada297216f0dc`) armado en el entorno de prueba, con datos sintéticos y el banco de la FEC-018 v0.2 sin validar. Este documento no es un registro de aprobación (Contexto §4). Nada sale del entorno de prueba sin las dos aprobaciones sobre la misma versión.

**Dictamen técnico: viable.** [Seguro] Todo lo que pide la FEC se resuelve con reglas en código, sin modelo de lenguaje (T11, regla 6 de DEV-IA). Hay un límite técnico que no depende de DEV-IA: la voz sintética del dispositivo no puede decir una consonante oclusiva sola (/p/, /t/, /k/); la versión final necesita grabaciones (§5.9). Ver B.4.

---

## Parte A · Para la supervisora (sin lenguaje técnico)

**Qué hay para probar.** Un archivo que se abre con doble clic: `descargas/AprenderSiendo_Encastre_del_abecedario_prueba.html`. Tiene las 27 letras más CH y LL, los dos modos («Mirar la letra» y «Escuchar el sonido»), los tres grados, los tres tipos de letra (MAYÚSCULA, minúscula y cursiva), el álbum del abecedario y, para la persona adulta y el profesional, sus vistas.

**Qué ve quien juega.**
- Arriba, los animales, cada uno con un hueco redondo. Abajo, las letras, cada una con una pestaña redonda. **Todas las piezas tienen el mismo corte**, así la forma no delata la pareja.
- Junta una letra con su animal arrastrándola o tocando primero la letra y después el animal. Si es la pareja, encaja y queda unida con un borde doble y una tilde. Si no, la letra vuelve a su lugar, sin sonido de error, y aparece «Esa no encaja. Probá con otra.».
- En «Mirar la letra» el nombre está escrito debajo del animal (en Fácil con la primera letra subrayada). En «Escuchar el sonido» el nombre está tapado con «¿Cómo se llama?» y aparece al encajar, con la primera letra subrayada.
- Nada suena solo: cada letra, cada animal y cada mensaje tiene su parlante. El de la letra dice el sonido; si la persona adulta lo elige, dice el nombre de la letra.
- Si se equivoca varias veces con la misma letra recibe ayuda en escalones: una pista, después la forma propia del encastre solo para esa pareja (triángulo, cuadrado u onda) y, al final, una demostración. El tablero siempre se puede terminar.
- Al terminar ve todas las parejas («P de pato»), suma figuritas a «Mi álbum del abecedario» por haber jugado y puede ver una idea para hacer fuera de la pantalla. W y X están en el álbum como letras que casi no se usan al principio de las palabras, sin pieza.

**Qué riesgos se controlan.** Que se resuelva por la forma de la pieza (corte único); tableros imposibles por el sonido (B y V, S y Z, Y y LL, C, K y Q, H con vocal nunca juntas en «Escuchar el sonido»); palabras que se usan como burla (fuera del banco); piezas cortadas o que se mueven solas en celulares chicos; que se presente como método para aprender a leer (rótulo de evidencia limitada en todas las pantallas de la persona adulta).

**Lo que les pido que miren.** Las 13 láminas nuevas (abeja, ballena, delfín, hipopótamo, iguana, koala, nutria, quirquincho, ratón, sapo, urraca, yacaré y zorro): son dibujos de prueba hechos por DEV-IA con la pauta del Memotest. Los demás animales son los mismos dibujos del Memotest que aprobaste, sin ningún cambio. Y las preguntas P4, P5, P6 y P8 de la FEC, que siguen con la propuesta de PSP-SR.

---

## Parte B · Revisión técnica para PSP-SR

### B.1 Arquitectura

| Pieza | Dónde | Qué hace |
| --- | --- | --- |
| Banco | `app/herramientas/abecedario/banco.json`, escrito por `scripts/abecedario_banco.py` (no se edita a mano) | Las 29 letras de §5.5 con principal, alternativos, conocimiento A/B/C, fonema inicial rioplatense, procedencia de la lámina, sonido y nombre de la letra, pares parecidos, exclusiones y los textos de la FEC |
| Ficha técnica | `app/herramientas/abecedario/modulo.json` | Rutas, modos y Estaciones, grados, escala de apoyos, M10, registro |
| Motor | `parte-motor.js` | Armado y validación de tableros, reglas del sonido y de la forma, tipos de error, apoyos, registro y ajuste de grado. Lógica pura, determinista |
| Láminas | `parte-dibujos.js` | Las del Memotest se toman al armar desde su archivo, sin copiarlas a mano; las 13 nuevas, dibujadas en código |
| Interfaz | `parte-interfaz.js` | Pantallas, arrastre y toque, encaje, apoyos, cierre, álbum, vistas |
| Archivo de prueba | `python3 app/build.py --abecedario` → `app/dist-abecedario/El_encastre_del_abecedario.html` | Un solo HTML, con las dos tipografías incrustadas, sin ningún recurso externo |

No integrado al portal todavía: entra como módulo (ADR-009) cuando tenga las dos aprobaciones.

### B.2 Trazabilidad a los requisitos

| Requisito | Cómo se cumple | Prueba |
| --- | --- | --- |
| 00a láminas originales | 27 animales del Memotest (APR-MEM-002) tomados tal cual de su archivo al armar; 13 nuevos de DEV-IA en código con PAU-MEM-001 (misma función de volumen) | `abecedario.test.js` compara texto a texto cada lámina y la función de volumen con las del Memotest |
| 00b sin copias ni IA | Dibujo de cero en código; sin IA generativa; sin imágenes de terceros | Sin recursos externos ni imágenes incrustadas en el archivo |
| 00c tipografías | Nunito (portal, OFL) y **Playwrite AR 400** (TypeTogether, Google Fonts, paquete @fontsource/playwrite-ar 6.0.0, **SIL OFL 1.1**, permite uso comercial e incrustación) [Seguro]. Licencia en `app/nucleo/fuentes/OFL-PlaywriteAR.txt`. Ninguna se rotula «para dislexia» | Verificado en la prueba |
| 00d registro por lámina | Pendiente: se completa cuando PSP-SR revise las 13 nuevas (autoría DEV-IA, 2026-12-26, sin herramienta, código propio del portal, revisión de parecido pendiente) | — |
| 01 una pareja por letra | Cada letra tiene un animal del banco que empieza con ella; la comparación acepta Á como A y nunca la C sola para CH ni la L sola para LL | 18 000 tableros validados |
| 02 sin Estación ni grado a la vista | Solo en la pantalla de la persona adulta (como dato del modo) y en la vista profesional | e2e: 45 tableros en 360 × 640 |
| 03 tipo de letra | Rótulo exacto; por defecto mayúscula en 3–8 y minúscula en 9–12; cursiva nunca por defecto; rige desde el tablero siguiente; no sube `apoyo_max`; letra y nombres en el mismo tipo | Caso 5 |
| 04 sin promesas, nivel C | Rótulo «Basada en práctica clínica, con evidencia limitada»; palabras prohibidas verificadas | Prueba de textos |
| 05 corte único | Pestaña redonda igual en todas; la forma propia solo en la pareja con apoyo de nivel 2 | Caso 3 (solo D–delfín cambia de forma) |
| 06 arrastrar o tocar | Las dos siempre, mismo resultado, sin límite de tiempo; teclado incluido | Caso 6 |
| 07 regla del sonido | Por fonema inicial del animal (seseo y yeísmo; la H toma la vocal que sigue) | 18 000 tableros; casos 2, 7 y 18 |
| 08 nombre tapado en `oir` | Franja «¿Cómo se llama?»; al encajar aparece con la inicial subrayada. Todas las piezas del mismo ancho para que el largo del nombre no dé pistas | e2e |
| 09 sin error | La letra vuelve despacio, sin sonido ni marca roja; apoyos por intentos con la misma letra (1.º mensaje, 2.º nivel 1, 3.º nivel 2, 4.º nivel 3) | Caso 3 |
| 10 audio al tocar | Nada suena al abrir ni al jugar sin tocar un parlante; el de la letra dice el sonido (o el nombre por ajuste) | e2e, caso 9 |
| 11 banco validado | Exclusiones de §5.4 verificadas; láminas con registro (ver 00d) | Caso 13 |
| 12 celular 360 × 640 | Sin desplazar, nombres enteros a 16 px o más. Si no entran todas las parejas, el tablero se reparte en pantallas parejas (5 = 3 + 2; 6 = 3 + 3), con los pares parecidos en la misma pantalla. Ninguna pieza se mueve sola | e2e: 45 tableros en todas las combinaciones; caso 8 |
| 13 álbum por jugar | Se ilumina con cualquier resultado; sin contador ni «completá» | e2e |
| 14 familia | Tiempo de uso y letras jugadas; la Estación solo como dato del modo | Caso 11 |
| 15 Fácil | Solo letras con principal A; en `oir` sin H, C, G, K, Q ni Y; sin CH ni LL | 18 000 tableros |
| 16 letras parecidas | Solo juntas en Difícil; en Difícil el armado incluye un par parecido (100 % de los tableros de prueba) | Prueba del motor |
| 17 reducir movimiento | Encaje de 280 ms; con «reducir movimiento» sin animación; sin destellos | e2e |
| 18 CH y LL | Dos letras en una pieza, mismo tamaño y tipo; chancho solo con CH, llama solo con LL; C–CH y L–LL juntas solo en «Mirar la letra» Difícil | Caso 17 |

Resultados de esta versión: `node tests/abecedario.test.js` **25 563 de 25 563** verificaciones; `node tests/abecedario.e2e.js` **672 de 672** (45 tableros jugados con toques y arrastres reales en 360 × 640, más los casos 3 a 9, 11, 12, 15 y 16). [Seguro]

### B.3 Decisiones técnicas de DEV-IA

1. **Pantallas por tablero.** En 360 × 640, Fácil (3 parejas) entra entero en todos los tipos de letra; Intermedio y Difícil se reparten en 2 pantallas (3 + 2 y 3 + 3). En 390 × 844 pasa lo mismo; en una tableta (820 × 1180) entra todo en una. Cada pantalla tiene sus letras y sus animales; «Seguir» pasa a la siguiente. Se registra `pantallas`. [Seguro]
2. **Piezas.** Letra: 72 × 72 px en 6–12 y 96 × 96 en 3–5 (más grandes en pantallas grandes). Animal: al menos del mismo tamaño, con la lámina en el 80 % del lado. Fondo de pieza de letra igual para todas (#FFF1D7): el color no indica la pareja. Tinta #102F54.
3. **Ancho por nombre.** Cada pieza de animal tiene el ancho de su nombre entero a 16 px o más; si todas entran iguales, van iguales.
4. **Letra que sobra (Difícil 9–12).** Nunca puede sonar como un animal del tablero (se suman la C ante e, i, la G ante e, i y la Y vocal) ni encajar en uno.
5. **Recorrido del abecedario.** El armado prefiere las letras menos jugadas en la sesión; no repite el mismo tablero dos veces seguidas.
6. **Datos.** Solo en memoria, con datos sintéticos; nada se guarda en el dispositivo ni sale de él. Nunca voz, texto, imagen ni ubicación.

### B.4 Lo que DEV-IA no decide y completó con una propuesta (a revisar)

Todo está marcado «PROPUESTA DEV-IA» en el banco.

| Tema | Qué hay hoy | Por qué |
| --- | --- | --- |
| **Sonido de la letra** | Voz sintética del dispositivo (R8). Continuas alargadas (aaa, mmm, sss, fff, lll, rrr, shh para LL y Y). Oclusivas con la sílaba más corta del animal (pa, ta, ka/ko, ki, ba, da, ga, cha, ña). La H dice «La H no suena.» | [Seguro] La voz sintética no puede decir /p/ sola. Necesito las grabaciones de §5.9 (o que PSP-SR fije qué texto usar mientras tanto) |
| Pista de nivel 2 | «Mirá la forma: esta letra y este animal encajan igual.» | La FEC define la ayuda pero no su texto |
| Demostración | Usa el texto de la FEC y suma «Ahora encajalas vos.» para devolver el turno | Ídem |
| «Contar» | Se reusan los textos aprobados del Memotest que aplican: «Decir el nombre en voz baja», «Pedir una pista» y «¿Cómo te resultó?» | La FEC pide «Contar» (M07-1) sin textos propios |
| Cierre suave y botones | Los del Memotest aprobado | Ídem |
| Riesgo | Botón «Pasó algo que me preocupa» para la persona adulta en el inicio y en «Contar»: interrumpe, muestra los recursos de PSP-SR §9.2 tal cual, simula el aviso al profesional y registra el evento | Caso 16; no hay texto libre en el juego |
| Pares parecidos en cursiva | b–d, p–q, m–n, n–u, a–o, e–l. **Observación:** en Playwrite AR la v y la u se parecen | §5.2 deja la lista a PSP-SR |
| Láminas que no van juntas | tigre–yaguareté, sapo–rana, lobo–zorro | Pauta §0: «en Fácil, dos animales no se parecen en grises» |

### B.5 Preguntas concretas para PSP-SR

1. **H en Intermedio (§5.2, «la H solo con apoyo»).** Entendí que la H no entra a «Escuchar el sonido» Intermedio salvo que el profesional la elija. ¿Es así, o querés que entre con la explicación «La H no suena» visible desde el principio?
2. **Animales de conocimiento B y C en 3–5.** La ruta 3–5 tiene «Mirar la letra» Intermedio, pero la columna B dice «conocido desde 6». Hoy en 3–5 solo entran animales A (quedan fuera I, N, Q, U e Y). ¿Lo confirmás?
3. **Urraca.** Dibujé la urraca común de la Argentina (azul violácea, cabeza negra, pecho claro), no la europea blanca y negra. ¿Cuál querés?
4. **Hornero (alternativo de la H).** La lámina aprobada del Memotest lo muestra con su nido, que puede llevar a decir «nido» u «horno». Solo aparece si la persona adulta elige «variar los animales». ¿Lo dejamos, pedimos una lámina sin nido o lo sacamos?
5. **Sonidos provisorios** de la tabla B.4: ¿los aceptás para el control clínico 2 con voz sintética, o preferís que el parlante de las oclusivas diga el nombre de la letra hasta tener las grabaciones?
6. **Lista de pares parecidos en cursiva** (B.4): ¿la confirmás o la cambiás?
7. **P4 de la FEC.** Hoy la pieza de cursiva muestra la minúscula. Si la supervisora elige también la mayúscula cursiva, es un cambio chico de tipografía.

### B.6 Limitaciones conocidas

- Las 13 láminas nuevas son de prueba (revisión de parecido pendiente, persona distinta de quien las hizo). Están en `descargas/Encastre_paquete_PSP-SR_v0.1.0/` en color y en grises.
- La nutria y el quirquincho, por ser menos conocidos, dependen más del parlante.
- El lector de pantalla puede leer el nombre del animal en «Escuchar el sonido» (la lámina tiene su nombre como texto alternativo): es un apoyo de acceso, igual que el parlante.
- Nivel de riesgo **Alto** (§6): pide casos de prueba ampliados y monitoreo reforzado antes de producción.

### B.7 Costo y plazo

Sin costo de modelos ni de servicios: corre en el dispositivo. [Seguro] Lo que falta para producción (grabaciones, láminas finales, aprobación técnica e integración al portal) depende de las respuestas de B.5 y del encargo de láminas.

---

*DEV-IA · Portal Especializado en Psicopedagogía Moderna · Bajo supervisión clínica de la Lic. Maricel Guadalupe Noseda, Mat. 101, Provincia del Neuquén. Este documento no es un registro de aprobación.*
