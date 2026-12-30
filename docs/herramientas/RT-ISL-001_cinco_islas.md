```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto; Responsable técnico, a designar)
ID: RT-ISL-001 v1.1
FECHA: 2026-12-30
REFIERE A: FEC-019 v0.2 (2026-12-30); RT-ISL-001-R v1.0 y su anexo A (control clínico 2 de la 0.1.0-prueba); decisión O1 de la supervisora (2026-12-30); FEC-019 v0.1; PROTO-ISL v0.1.1-prueba
```

# RT-ISL-001 · «Cinco islas» · Revisión técnica

> v1.1 (2026-12-30): versión de prueba **0.1.1-prueba**, construida sobre la FEC-019 v0.2. Los cambios están en la **Parte G**, al principio. Las partes A a F son las de la v1.0 (0.1.0-prueba) y quedan como historia; donde la Parte G dice otra cosa, vale la Parte G.

## Parte G · v1.1: cambios de la 0.1.1-prueba (FEC-019 v0.2, RT-ISL-001-R v1.0 y anexo A)

**Artefacto:** `AprenderSiendo_Cinco_islas_v0.1.1-prueba.html` · SHA-256 `b798bec586e96b44738c45d6f0bc1ba9aab95b45dcf96d98685f101a814383af` · 622 607 bytes. Batería: **3552 de 3552 verificaciones** (`node tests/cinco-islas.e2e.js`, también en la integración continua).

### G.1 Para la supervisora (sin términos técnicos)

[Seguro] Hice los cambios que pidió PSP-SR. El juego cuenta como «bien hecho» lo mismo que el prototipo, con la tolerancia de cada actividad. Al contar tocando, si la persona se equivoca, la voz cuenta junto con ella. La respiración cierra con «Listo. Respiraste despacio.». Los dibujos ya no quedan más chicos que 56 px: si no entran, el juego pone menos opciones. Los datos de práctica solo se mandan al portal, nunca a cualquier sitio. Los interruptores de Ajustes son más grandes. Registré su decisión de que «Cinco islas» reemplace a la «Isla de Juegos» (O1). El cambio en el portal se hace recién con las dos aprobaciones.

### G.2 Trazabilidad de los cambios

| Pedido | Qué hice | Verificación |
| --- | --- | --- |
| REQ-CLI-ISL-06 y tabla 5.2.1 | Acierto = sin ayuda y dentro de la tolerancia. Las tolerancias pasan a `modulo.json` (`tolerancias`: buscar iguales 1, memotest 1 por pareja, cambio de regla 2, pez 1, rana 2/2/1). Con ayuda nunca es acierto, aunque esté dentro de la tolerancia. | e2e: valores de la tabla, caso 17, ítem con ayuda no es acierto |
| 5.3 Contar tocando | Tocar marca sin voz. Al primer error se ve la pista, la voz dice «Contemos juntos.» y después cuenta cada objeto mientras se ilumina (uno por segundo). El ítem queda con ayuda (apoyo 1). | e2e caso 18 (voz interceptada: «Contemos juntos. uno, dos, tres…») |
| 5.5 Respiración | «Listo. Respiraste despacio.» en lugar de «Muy bien» | e2e: el control de textos ya no marca nada |
| REQ-CLI-ISL-26 | Sin cambios: ya hacía lo confirmado. Los dígrafos no aparecen como letra pedida en este banco, porque la lista de letras de «letra inicial» no tiene CH ni LL. | e2e (2700 juegos) |
| REQ-CLI-ISL-27 | Las láminas de las opciones, de las cartas y de las figuras a buscar no bajan de `lamina_min_px` (56). Si la actividad no entra así, se arma de nuevo con menos opciones: ordenar por tamaño con 4 y buscar iguales 3 × 3 con 3. Se registra `adaptado_por_pantalla`. | e2e: ninguna lámina de menos de 56 px en las 450 pantallas; reducción con barrido en buscar iguales Intermedio y Difícil |
| Casos 17 a 19 | Agregados a la prueba | Ver G.3 sobre el caso 19 |
| O5 | El aviso de cada sesión va solo al origen del portal que contiene el juego, como en el Memotest (O10). Si no se puede confirmar el origen (archivo suelto u otro sitio), no se manda nada. | e2e: no hay `postMessage` con «*» |
| O6 | Interruptores de Ajustes de 44 px de alto | e2e |
| O2 | [Probable] Al integrar al portal, la puerta de 3 segundos abre solo edad, lectura automática y grupo de actividades. Los datos de práctica, la ficha y el borrado pasan a la cuenta. El archivo suelto los sigue mostrando detrás de la puerta, porque no tiene cuenta. | Se hace al integrar |
| O3 | `adaptado_por_pantalla` sumado a los campos por ítem. «¿Cómo te resultó?» sigue sin guardarse. | `modulo.json` |
| O1 | Registrado en `modulo.json`. La «Isla de Juegos» se saca y «Cinco islas» entra en su lugar cuando tenga las dos aprobaciones sobre la misma versión. | Se hace al integrar |

### G.3 Lo que tenés que saber (PSP-SR)

1. **Caso 19.** [Seguro] En 360 × 640 con botones extra grandes, las láminas de ordenar por tamaño quedan de 77 px, así que REQ-CLI-ISL-27 no reduce y hay 5 animales. Pasa igual con MAYÚSCULA y letra muy grande. Con barrido quedan justo en 56 px y tampoco reduce. La reducción sí se activa con barrido en buscar iguales Intermedio y Difícil (3 × 3 con 3). Seguí la regla de REQ-CLI-ISL-27 («si quedarían de menos de 56 px») y no el resultado que espera el caso 19. Si querés que con botones extra grandes ordenar por tamaño tenga siempre 4, es una regla aparte y la agrego.
2. **La voz de «contemos juntos» suena sin tocar el parlante.** [Seguro] Es la única excepción a D2, porque la FEC v0.2 la define como la pista misma. Confirmá que la supervisora lo acepta así.
3. **«Letras que encajan» 0.1.2 frente a 0.1.1.** [Seguro] La 0.1.2-prueba (huella a86c0ba2…) es mi respuesta a RT-ABC-001-R v1.1. Cambió: O9 (el subrayado de la inicial se mide sobre la tinta real de la letra), O10 (pares parecidos g–y y G–J) y la pista de «Escuchar el sonido» después de un nombre distinto. **Las láminas no cambiaron**: el archivo de dibujos es idéntico entre las dos versiones. Ratón, abeja, ballena, delfín y zorro siguen sin registro de autoría ni de parecido (O4). Hacen falta para APR-ISL-001 y los hace la supervisora.

### G.4 Pendientes para el registro de aprobación (APR-ISL-001)

Control clínico 2 de esta versión (PSP-SR); registro de autoría y de parecido de las 5 láminas nuevas (O4); grabaciones de voz validadas (REQ-CLI-ISL-17); aprobación técnica del responsable técnico sobre la misma huella.



**Estado:** borrador para el control clínico 2. Solo entorno de prueba y datos sintéticos. Este documento no es un registro de aprobación.

**Artefacto:** `AprenderSiendo_Cinco_islas_v0.1.0-prueba.html` · huella SHA-256 en `HUELLA_SHA256.txt` del paquete (la misma que imprime `python3 app/build.py --cinco-islas`).

## Parte A · Para la supervisora (sin términos técnicos)

**Qué cambia para quien juega.** [Seguro] El juego es el mismo que armó PSP-SR en el prototipo: las mismas cinco islas, las mismas actividades y los mismos textos. Lo que hice yo:

1. Ahora se ve como el resto del portal: letra Nunito, colores y botones de Aprender Siendo.
2. En celulares chicos (360 × 640) cada juego entra entero en la pantalla y nada se corre cuando aparece una pista o un mensaje: el lugar para la pista y el mensaje queda guardado desde el principio, abajo.
3. Cada pantalla tiene su parlante (también el cierre, la idea para jugar fuera de la pantalla, el descanso y el mensaje de cada juego). Nada suena solo, salvo que la persona adulta active la lectura automática (D2).
4. Corregí un detalle: en «Recordar» podían salir juntos la rana y la tortuga, que se parecen. Ya no.
5. Al contar tocando, el número ya no se dice en voz alta solo (D2). Lo pregunto en la Parte D por si PSP-SR prefiere que suene.

**Qué riesgos se controlan.** Una prueba automática juega las 45 actividades en celulares y computadora, con letra normal, muy grande, en MAYÚSCULA, con botones extra grandes y con barrido, y revisa que nada se corte ni quede afuera; genera 2700 juegos para revisar que no aparezcan dibujos parecidos juntos ni letras que suenan igual; y comprueba los 16 casos de la ficha.

**Qué se le pide.** Mirar el archivo de prueba y decidir si PSP-SR hace el control clínico 2 sobre esta versión. No sale a producción hasta tener su aprobación y la técnica, registradas sobre el mismo archivo.

## Parte B · Viabilidad y arquitectura

- **Viable.** [Seguro] Todo es contenido cerrado escrito en el archivo, sin generación en vivo ni modelo de lenguaje (T11, CRIT-002 regla 9). Las reglas de ajuste (M10) son código determinista; sus números están en `modulo.json` (`m10`, `rutas`), no en el código.
- **Dónde está:** `app/herramientas/cinco-islas/` (`cinco-islas.html` y `modulo.json`). Archivo suelto: `python3 app/build.py --cinco-islas` → `app/dist-cinco-islas/Cinco_islas.html`. `activo: false`: no entra al portal hasta las dos aprobaciones.
- **Láminas (REQ-CLI-ISL-00a).** [Seguro] No se copian: al armar el archivo se toman del bloque de dibujos del Memotest (APR-MEM-002, estilo con volumen) y de la parte de dibujos de «Letras que encajan». Si alguno de esos bloques cambia de forma, el armado se detiene. Ratón, abeja, ballena, delfín y zorro son de «Letras que encajan» y siguen sin el registro de autoría y revisión de parecido (pendiente de esa herramienta, O8).
- **Sin emojis, íconos de terceros ni fuentes externas (00b).** [Seguro] Nunito (OFL) incrustada desde el núcleo; íconos dibujados en el archivo.
- **Relación con la «Isla de Juegos» de la beta 2.** [Probable] «Cinco islas» la reemplaza. Propongo hacer el cambio en el portal recién con las dos aprobaciones, con la misma integración aislada que usa hoy la Isla (marco sin acceso a la app; el juego solo avisa datos de práctica).

## Parte C · Trazabilidad

| REQ-CLI-ISL | Cómo se cumple | Verificación |
| --- | --- | --- |
| 00a | Láminas tomadas al armar del Memotest y de Letras que encajan | El armado se detiene si faltan |
| 00b | Sin emojis ni fuentes externas; Nunito incrustada | Revisión del archivo |
| 00c | Paradigmas generales del prototipo; ningún ítem comercial | Contenido de PSP-SR, sin cambios |
| 01 | El chico no ve Estación, grado ni números de nivel | e2e: 450 pantallas sin «Estación», «Fácil», «nivel», «%» |
| 02 | Paso de Estación solo desde la vista adulta; aviso con Difícil y ≥85 % | e2e |
| 03 | Islas nombradas por acciones; control de áreas clínicas | Control de textos |
| 04 | Declaraciones A y B en la vista adulta, textos de PSP-SR | Revisión del archivo |
| 05 a 10 | M10 en código, números en `modulo.json` | e2e casos 1, 2, 3 y umbrales 60 %, 70 %, 5 ítems |
| 11 | Barrido: tareas de flujo 1,5 veces más lentas | e2e caso 4 (3600 ms medidos) |
| 12 | Pares parecidos nunca juntos, ahora también en «Recordar» | e2e: 2700 juegos generados |
| 13 | Letras que suenan igual nunca compiten; sin H | e2e |
| 14 | «Cuál no va»: animal contra comida o fruta | e2e |
| 15 | Rutinas fuera hasta tener láminas | Sin cambios |
| 16, 22 | Frase de proceso por actividad, escuchable en la franja | e2e |
| 17 | Nada suena solo; parlante en todas las pantallas | e2e caso 13 (voz interceptada: 0 lecturas sin tocar) |
| 18 | Juego en alto fijo; la actividad se achica hasta entrar; objetivos ≥ 44 px; franja reservada | e2e: 45 actividades × 5 vistas × 2 |
| 19 | Cierre suave con el texto fijo; sin flores ese día | e2e casos 5 y 6 |
| 20 | Control automático de ideas (fotos, compras, impresiones, pantalla, riesgo) | e2e caso 15 |
| 21 | Puerta: mantener apretado 3 s (también con teclado) | e2e: un toque y 1,5 s no abren |
| 23 | Segundo error: respuesta marcada, no acertado y con ayuda | e2e |
| 24 | Barra espaciadora y botón de barrido tocan «¡Toco!» | e2e |
| 25 | Flor, «¿Cómo te resultó?» y la idea, las dos salteables | e2e |
| 26 | MAYÚSCULA o minúscula cambia consignas, palabras, opciones, mensajes y la letra pedida | e2e y captura 10 |

Resultado de la batería: **3070 de 3070 verificaciones pasaron** (`node tests/cinco-islas.e2e.js`, también en la integración continua).

## Parte D · Preguntas y observaciones para PSP-SR

1. **Contar tocando y D2 (no bloqueante).** El prototipo decía el número en voz alta al tocar cada objeto. Lo dejé sonando solo con la lectura automática encendida, para cumplir D2. ¿Querés que suene siempre al contar, como apoyo de la tarea?
2. **«Acierto» en actividades con mecánica propia (bloqueante para cerrar M10).** REQ-CLI-ISL-06 dice «acierto = sin ningún error», pero el prototipo da por acertadas con algunos errores: buscar iguales (hasta 1), memotest (fallos ≤ parejas), cambio de regla (hasta 2), pez y rana (hasta 1 o 2). Mantuve lo del prototipo. ¿Cuál vale?
3. **«Muy bien» en la pausa para respirar.** El control de textos lo marca como elogio genérico (M18-2). No lo cambié: ¿lo reemplazás?
4. **Letra pedida en minúscula.** En «letra inicial», con minúscula elegida la letra se ve «r» y con MAYÚSCULA «R». Es mi lectura de REQ-CLI-ISL-26; confirmalo.
5. **Dibujos chicos.** En 360 × 640 con barrido o botones extra grandes, algunas actividades (ordenar 4 y 5 animales, buscar iguales 4 × 3) achican los dibujos hasta la mitad para entrar. Siguen siendo objetivos de 44 px o más. Si preferís menos opciones en esos casos, decime cuál.

## Parte E · Puerta para adultos y guardado (lo que pide la FEC)

- **Puerta.** En el archivo de prueba: mantener apretado 3 segundos, con barra que se llena y alternativa de teclado (Espacio o Enter sostenidos). [Probable] En el portal, la zona para personas adultas vive en el área de Personas y familias, detrás del inicio de sesión de la cuenta; dentro del juego queda solo la puerta de 3 segundos para ajustes rápidos.
- **Guardado.** Prueba: solo en el dispositivo (`localStorage`), sin nombre ni datos personales, con «Borrar los datos de práctica». Producción [Suposición, decide el responsable técnico]: el juego, aislado, avisa al portal por sesión los campos de la §8 (isla, Estación, grado, actividad, acierto, con ayuda, apoyo máximo, duración; cambio de grado, piso, terminada); el portal los guarda seudonimizados con la identidad separada (PSP-SR 9.4). «¿Cómo te resultó?» no se guarda.

## Parte F · Pendientes que no hace DEV-IA

Grabaciones de audio validadas (REQ-CLI-ISL-17); registro de autoría y revisión de parecido de las láminas nuevas de «Letras que encajan»; tabla de anclajes por dominio (C7); calibración de minutos 3–5 y 9–12; láminas de rutinas (REQ-CLI-ISL-15).

---
*DEV-IA · Bajo supervisión clínica de la Lic. Maricel Guadalupe Noseda, Mat. 101, Neuquén. Este documento no es un registro de aprobación.*
