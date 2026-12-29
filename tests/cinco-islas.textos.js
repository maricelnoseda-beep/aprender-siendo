// «Cinco islas» (FEC-019): control automático de textos para chicos y de ideas fuera de la pantalla (casos 14, 15 y 16 de la sección 10).
// Es un control técnico de apoyo: no reemplaza el control clínico de PSP-SR ni decide textos. Solo marca palabras que la FEC prohíbe.
'use strict';
// REQ-CLI-ISL-16 (elogio a la persona, «¡Mal!»), §5.5 vocabulario («misión», «reto», «desafío»), T03 («amigo»), REQ-CLI-ISL-03 (áreas clínicas
// y diagnósticos), caso 16 («paciente»).
const PROHIBIDO_NINO = [
  [/¡?\bgenial\b/i, 'elogio genérico (REQ-CLI-ISL-16)'],
  [/inteligente/i, 'elogio a la persona (REQ-CLI-ISL-16)'],
  [/\bgenio\b/i, 'elogio a la persona (REQ-CLI-ISL-16)'],
  [/¡\s*mal\b|\bmal hecho\b|\bincorrect/i, 'devolución negativa (REQ-CLI-ISL-16)'],
  [/\bmuy bien\b|\bexcelente\b|\bperfecto\b|\bbravo\b/i, 'elogio genérico (M18-2)'],
  [/\bmisi[oó]n/i, 'vocabulario: «aventura», nunca «misión» (§5.5)'],
  [/\breto\b|\bdesaf[ií]o/i, 'vocabulario: sin «reto» ni «desafío» en pantallas de chicos (§5.5)'],
  [/\bamig[oa]s?\b/i, '«compañero», nunca «amigo» (T03)'],
  [/\bpaciente/i, 'nunca «paciente» (caso 16)'],
  [/\bmemoria\b|funciones ejecutivas|\blenguaje\b|\bAtención\b|diagn[oó]stic|trastorno|dislexia|discalculia|\bTDAH\b/, 'área clínica o diagnóstico (REQ-CLI-ISL-03)'],
  [/\bnivel\b|\bpuntaje|\bpuntos\b.*\bganaste|%|\bEstaci[oó]n\b|\bsubiste\b|\bbajaste\b/i, 'nivel, puntaje o Estación a la vista del chico (REQ-CLI-ISL-01, 10)'],
];
// REQ-CLI-ISL-20 (M06-2, CRIT-002 caso d): sin fotos, compras, impresiones, riesgo físico ni más pantalla; sin que el adulto evalúe.
const PROHIBIDO_IDEA = [
  [/\bfoto|fotograf|filmen|graben/i, 'pide una foto o una grabación'],
  [/\bcompr/i, 'pide comprar'],
  [/imprim|impres/i, 'pide imprimir'],
  [/pantalla|celular|tablet|computadora|\bvideo|\bapp\b/i, 'más pantalla'],
  [/cuchill|fuego|horno|hornalla|\bcalle\b|f[oó]sforo|tijera/i, 'riesgo físico'],
  [/\bcorrij|\beval[uú]|\bpuntaje|\bnota\b/i, 'la persona adulta evalúa'],
];
const revisar = (lista, texto) => lista.filter(([re]) => re.test(texto)).map(([, m]) => m);
module.exports = {
  revisarNino: (t) => revisar(PROHIBIDO_NINO, t),
  revisarIdea: (t) => revisar(PROHIBIDO_IDEA, t).concat(revisar(PROHIBIDO_NINO, t)),
};
