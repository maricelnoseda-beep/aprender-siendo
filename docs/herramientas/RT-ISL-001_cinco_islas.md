```
TIPO: Revisión técnica
DE: DEV-IA
PARA: PSP-SR (copia: Supervisora; Responsable del proyecto; Responsable técnico, a designar)
ID: RT-ISL-001 v1.0
FECHA: 2026-12-29
REFIERE A: FEC-019 v0.1 (2026-12-28); PROTO-ISL v0.1.1-prueba; decisiones D1 a D4 de la supervisora (2026-12-28)
```

# RT-ISL-001 · «Cinco islas» · Revisión técnica y versión de prueba 0.1.0-prueba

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
