```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto)
ID: RT-ABC-001 v1.0
FECHA: 2026-12-26
REFIERE A: FEC-018 v0.2 (El encastre del abecedario); decisiones D1 a D4 de la supervisora (2026-12-26); PAU-MEM-001 v1.0; APR-MEM-002; FEC-015 v0.3 (D7, D8; REQ-CLI-EXP-21 y 22); FEC-017 v0.2 (REQ-CLI-MEM-26 y 27)
```

# RT-ABC-001 · El encastre del abecedario (nombre de trabajo)

**Estado.** Prototipo **v0.1.0-prueba** (huella SHA-256 del archivo de prueba: `d3509e3cfc9b21edf9dff95b5fd089c48e48bb2b175b8f93842ada297216f0dc`) armado en el entorno de prueba, con datos sintéticos y el banco de la FEC-018 v0.2 sin validar. Este documento no es un registro de aprobación (Contexto §4). Nada sale del entorno de prueba sin las dos aprobaciones sobre la misma versión.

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
