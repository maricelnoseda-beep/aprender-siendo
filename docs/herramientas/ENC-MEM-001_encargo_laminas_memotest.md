```
TIPO: Revisión técnica
DE: DEV-IA
PARA: Quien ilustre y Responsable del proyecto (copia: PSP-SR; Supervisora)
ID: ENC-MEM-001 v1.0
FECHA: 2026-12-22
REFIERE A: PAU-MEM-001 v1.0 (pauta de estilo con volumen, decisión de la supervisora del 2026-12-21); APR-MEM-001 (v0.1.5-prueba); FEC-017 v0.2 (0.3, 5.5, 5.9, REQ-CLI-MEM-00e, REQ-CLI-MEM-15); RT-MEM-001-R v1.1 (B3)
```

# Encargo de las láminas finales del Memotest de las cinco categorías

**Estado.** [Seguro] La v0.1.5-prueba aprobada no cambia. Las láminas finales entran en una versión nueva (v0.2.0-prueba), con su control clínico y su registro de aprobación. Hasta entonces el juego sigue con los bocetos.

## 1. Pauta de estilo (vinculante)

Rige **PAU-MEM-001 v1.0** (`docs/herramientas/PAU-MEM-001_pauta_laminas_memotest.md`) para las cinco categorías: volumen suave con luz arriba a la izquierda, brillo y sombra apoyada; contorno fino un tono más oscuro que el relleno; una figura entera, de frente, sin fondo ni texto; reconocible en grises; objeto que identifica ≥ 1/3 de la carta; personas con paridad, contraestereotipo, tonos de piel variados y caras neutras; pan alargado con cortes; colores con la misma gota y el color exacto del banco; animales sin amenaza; láminas propias con cesión de derechos, sin usar como base la imagen comercial que llegó al principio.

Las muestras de referencia (gato, bombero, médica, pan, fútbol, rojo) son guía de estilo, no láminas para copiar.

## 2. Qué hay que dibujar

| Categoría | Elementos | Qué se entrega por elemento |
| --- | --- | --- |
| Profesiones | 30 | Una persona en versión femenina y otra masculina (el juego elige según la forma de la palabra) |
| Deportes | 30 | Igual que profesiones: persona en versión femenina y masculina, con el elemento del deporte |
| Animales | 34 | Una lámina |
| Comidas | 30 | Una lámina |
| Colores | 19 | **Una sola gota** para todos; el juego la pinta con el color del banco |

[Seguro] La lista de elementos por grado sale de `app/herramientas/memotest/banco.json` (no se copia acá para que no queden dos listas). Los grupos de parecidos del banco, y en Fácil chef–panadero y pan–papa, se revisan especialmente en grises (regla 3 de la pauta).

## 3. Formato técnico (decisión de DEV-IA)

1. **SVG**, `viewBox="0 0 100 100"`, figura centrada con 6 de margen. Sin texto, sin imágenes rasterizadas embebidas, sin fuentes ni recursos externos, sin scripts.
2. **Peso:** hasta 12 KB por lámina (el juego es un solo archivo que funciona sin conexión).
3. **Degradés y filtros** con `id` que empiece por el id del elemento (por ejemplo `animales-gato-luz`), para que no choquen entre cartas.
4. **Personas: piel y pelo intercambiables.** Toda superficie de piel con `class="piel"` y todo el pelo con `class="pelo"`, en un solo tono plano: el juego pone uno de los 5 tonos de piel y 5 de pelo del banco. El volumen de piel y pelo se hace con capas de sombra y brillo semitransparentes encima, no cambiando el tono.
5. **Personas: discapacidad como capa.** El juego rota cuatro tipos (silla de ruedas, audífono, prótesis, bastón). Audífono, prótesis y bastón van como capas separadas (`<g class="disc-audifono">`, etc.) sobre la figura de pie. La silla de ruedas pide una figura sentada (ver pregunta 1).
6. **Colores:** gota con `class="color"` en un solo tono plano que el juego reemplaza por el del banco; brillo blanco chico y borde algo más oscuro como capas aparte (regla 7 de la pauta).
7. **Nombre del archivo:** el id del banco (`profesiones-chef-f.svg`, `profesiones-chef-m.svg`, `animales-gato.svg`, `colores-gota.svg`).

## 4. Cómo entra al juego

1. Entregas por categoría, en una carpeta compartida.
2. DEV-IA las integra con el generador, completa el registro por lámina en `laminas.json` (autoría, fecha, herramienta de IA generativa si la hubo, cesión de derechos, revisión de parecido por otra persona) y corre las pruebas automáticas: peso, formato, que no haya texto ni recursos externos.
3. Se regeneran el informe de grises y el de daltonismo con las láminas finales.
4. PSP-SR hace el control clínico (incluye la revisión de parecido de `laminas.json` que sigue abierta) y la supervisora aprueba la nueva versión.

## 5. Preguntas

1. **Silla de ruedas** (para PSP-SR). [Seguro] Hoy cualquier persona del tablero puede salir en silla. Con láminas finales, eso duplica el trabajo de las 60 personas (de pie y sentada, en las dos versiones). ¿Va en todas, o definís un grupo de profesiones y deportes donde rota la silla (por ejemplo, la mitad), y en las otras rotan audífono, prótesis y bastón?
2. **IA generativa. Respondida.** [Seguro] La supervisora la admite como ayuda de quien ilustre (2026-12-21). Condiciones técnicas: la herramienta queda registrada por lámina en `laminas.json` y en los créditos, con revisión de parecido por otra persona, como en Chef en Acción; sin generación en vivo dentro del juego.
3. **Contrato y cesión de derechos** (para el responsable del proyecto). Falta definir quién ilustra y el contrato.
