import type { KivunoLevel } from '@/types/domain';
import type { CurriculumActivityMetadata } from '@/lib/curriculum';

export type LessonChoice = {
  label: string;
  consequence: string;
  explanation: string;
};

export type Lesson = {
  id: string;
  level: KivunoLevel;
  title: string;
  subtitle: string;
  emoji: string;
  xp: number;
  scene: string;
  choices: readonly LessonChoice[];
  explanation: string;
  curriculum?: CurriculumActivityMetadata;
  renderer?: 'finite-session';
  learning?: string;
};

export const lessonCatalog: readonly Lesson[] = [
  {
    id: 'explorer-money-basics', level: 'explorador', curriculum: { stage: 'Descubre', curriculumUnitId: 'E1-C02', skills: ['Entender el intercambio y distinguir dinero de objetos'] }, title: '¿Para qué sirve el dinero?', subtitle: 'Elige qué hacer con 10 K.', emoji: '🪙', xp: 10,
    scene: 'Tienes 10 K. Ves una fruta por 3 K y un juguete por 8 K.',
    choices: [
      { label: 'Comprar la fruta', consequence: 'Te quedan 7 K.', explanation: 'Usaste dinero para intercambiarlo por algo y todavía conservas una parte.' },
      { label: 'Comprar el juguete', consequence: 'Te quedan 2 K.', explanation: 'Elegiste el juguete. Ahora tienes menos K para otra cosa.' },
      { label: 'Guardar los 10 K', consequence: 'Te quedan los 10 K.', explanation: 'Guardar mantiene abiertas tus opciones para después.' },
    ], explanation: 'El dinero sirve para intercambiar y elegir. Cuando lo usas en algo, queda menos para otra cosa.',
  },
  {
    id: 'explorer-save-for-later', level: 'explorador', curriculum: { stage: 'Descubre', curriculumUnitId: 'E1-C11', skills: ['Comprender acumulación progresiva'] }, title: 'Guardar para después', subtitle: 'Practica el ahorro y la espera.', emoji: '🐷', xp: 10,
    scene: 'Tienes 6 K. Quieres algo que cuesta 10 K.',
    choices: [
      { label: 'Gastar los 6 K', consequence: 'Te quedan 0 K para tu meta.', explanation: 'Si gastas ahora, tendrás que comenzar a ahorrar otro día.' },
      { label: 'Guardar los 6 K', consequence: 'Ya tienes 6 de 10 K.', explanation: 'Esperar te acerca más rápido a lo que quieres.' },
      { label: 'Guardar 3 K y usar 3 K', consequence: 'Tienes 3 de 10 K para tu meta.', explanation: 'Puedes usar una parte y guardar otra. Avanzas más despacio, pero sigues avanzando.' },
    ], explanation: 'Ahorrar es guardar una parte hoy para poder usarla después.',
  },
  {
    id: 'explorer-needs-and-wants', level: 'explorador', curriculum: { stage: 'Descubre', curriculumUnitId: 'E1-C07', skills: ['Distinguir necesidad y deseo según contexto'] }, title: 'Necesidad o deseo', subtitle: 'Mira la situación antes de decidir.', emoji: '🤔', xp: 15,
    scene: '¿Cuál de estas opciones muestra mejor que la situación importa?',
    choices: [
      { label: 'Comida y medicamento suelen ser necesidades', consequence: 'Ayudan a alimentarnos y cuidar la salud.', explanation: 'Suelen ser necesidades cuando hacen falta para vivir y estar bien.' },
      { label: 'Juguete y helado suelen ser deseos', consequence: 'Podemos disfrutarlos, pero normalmente pueden esperar.', explanation: 'Un deseo puede ser importante para ti, aunque no sea urgente.' },
      { label: 'Los útiles dependen de la situación', consequence: 'Pueden ser necesarios para estudiar o un extra si ya tienes suficientes.', explanation: 'Una misma cosa puede cambiar según lo que ya tienes y lo que necesitas hacer.' },
    ], explanation: 'Necesidad y deseo no siempre son etiquetas rígidas. La situación también cuenta.',
  },
  {
    id: 'explorer-buy-and-change', level: 'explorador', renderer: 'finite-session', curriculum: { stage: 'Descubre', curriculumUnitId: 'E1-C05', skills: ['Calcular pago menos precio'] }, title: 'Comprar y recibir vuelto', subtitle: 'Practica el vuelto en cinco compras simuladas.', emoji: '🧾', xp: 15,
    scene: 'Practica con cinco compras simuladas. Tu saldo personal no cambia.',
    choices: [],
    explanation: 'El vuelto se calcula restando el precio a la cantidad pagada.',
    learning: 'Para calcular el vuelto, resta el precio a la cantidad pagada. Si pagas el valor exacto, el vuelto es cero.',
  },
  {
    id: 'strategist-budget-basics', level: 'estratega', curriculum: { stage: 'Administra', curriculumUnitId: 'E2-C04', skills: ['Planificar y ajustar recursos'] }, title: 'Organiza tus Kivunos', subtitle: 'Compara tres formas de distribuir 50 K.', emoji: '📊', xp: 15,
    scene: 'Tienes 50 K para toda la semana. Debes decidir cuánto usar, ahorrar y reservar para una meta.',
    choices: [
      { label: 'Usar 35 · Ahorrar 10 · Meta 5', consequence: 'Tienes más para usar hoy y sólo 15 K quedan reservados.', explanation: 'Da flexibilidad inmediata, pero tus planes avanzan más lentamente.' },
      { label: 'Usar 20 · Ahorrar 15 · Meta 15', consequence: 'Repartes los 50 K de forma equilibrada.', explanation: 'Equilibra necesidades de la semana, ahorro y meta.' },
      { label: 'Usar 10 · Ahorrar 20 · Meta 20', consequence: 'Reservas 40 K y usas sólo 10 K esta semana.', explanation: 'Tus planes avanzan rápido, pero tendrás menos margen para gastos inesperados.' },
    ], explanation: 'Un presupuesto reparte dinero según prioridades. No hay una única distribución correcta.',
  },
  {
    id: 'strategist-wait-or-buy', level: 'estratega', title: '¿Comprar ahora o esperar?', subtitle: 'Piensa en el costo de oportunidad.', emoji: '⏳', xp: 15,
    scene: 'Quieres audífonos de 40 K. Tienes 30 K y la próxima semana recibirás 15 K.',
    choices: [
      { label: 'Comprar otra cosa ahora', consequence: 'Disfrutas algo hoy, pero te alejas de los audífonos.', explanation: 'Lo que eliges ahora tiene un costo de oportunidad: renuncias a otra opción.' },
      { label: 'Esperar una semana', consequence: 'Tendrías 45 K: alcanzaría y quedarían 5 K.', explanation: 'Esperar permite alcanzar la compra sin quedar en cero.' },
      { label: 'Gastar una parte y seguir ahorrando', consequence: 'Mantienes el plan, pero tardarás más.', explanation: 'Puedes combinar prioridades si aceptas mover la fecha de tu meta.' },
    ], explanation: 'Planificar es comparar lo que obtienes hoy con lo que podrías lograr después.',
  },
  {
    id: 'strategist-plan-a-goal', level: 'estratega', curriculum: { stage: 'Administra', curriculumUnitId: 'E2-C05', skills: ['Estimar aportes, progreso y plazo'] }, title: 'Planifica una meta', subtitle: 'Avanza semana a semana.', emoji: '🎯', xp: 20,
    scene: 'Quieres algo de 60 K y puedes ahorrar 15 K por semana.',
    choices: [
      { label: 'Guardar 15 K durante 4 semanas', consequence: '15 + 15 + 15 + 15 = 60 K.', explanation: 'Con un ritmo constante alcanzarías la meta en cuatro semanas.' },
      { label: 'Guardar menos una semana y ajustar después', consequence: 'La meta puede tardar más o requerir compensar otra semana.', explanation: 'Un plan puede cambiar. Lo importante es revisar y ajustar.' },
      { label: 'Guardar una cantidad distinta cada semana', consequence: 'La fecha dependerá del total que logres reunir.', explanation: 'Puedes usar un plan flexible y mirar el avance acumulado, sin convertirlo en un examen.' },
    ], explanation: 'Una meta necesita una cantidad, un ritmo y ajustes cuando algo cambia.',
  },
  {
    id: 'creator-costs-and-profit', level: 'creador', curriculum: { stage: 'Crea', curriculumUnitId: 'E3-C09', skills: ['Analizar resultados'] }, title: 'Costo, precio y ganancia', subtitle: 'Conoce los números de un proyecto.', emoji: '💼', xp: 20,
    scene: 'Preparas 10 pulseras. Cada una cuesta 2 K en materiales y quieres venderlas a 4 K.',
    choices: [
      { label: 'Vender las 10', consequence: 'Costo: 20 K · Ingreso: 40 K · Ganancia posible: 20 K.', explanation: 'La ganancia es lo que queda al restar los costos a los ingresos.' },
      { label: 'Vender sólo 5', consequence: 'Ingresas 20 K, pero aún tienes 5 pulseras sin vender.', explanation: 'La ganancia depende de cuántas vendas y de los costos que ya pagaste.' },
      { label: 'Los materiales suben de precio', consequence: 'El costo aumenta y la ganancia posible baja.', explanation: 'Cambios en costos, precio o ventas modifican el resultado.' },
    ], explanation: 'Ingreso no es lo mismo que ganancia. Primero hay que considerar todos los costos.',
  },
  {
    id: 'creator-evaluate-opportunity', level: 'creador', curriculum: { stage: 'Crea', curriculumUnitId: 'E3-C14', skills: ['Anticipar pérdidas y contingencias'] }, title: '¿Vale la pena esta oportunidad?', subtitle: 'Compara beneficio, riesgo e incertidumbre.', emoji: '💡', xp: 20,
    scene: 'Tienes 50 K. Un proyecto requiere 30 K en materiales y podría generar 45 K si vendes todo.',
    choices: [
      { label: 'Hacer el proyecto completo', consequence: 'Ganancia potencial: 15 K. Quedan 30 K inmovilizados hasta vender.', explanation: 'Podrías ganar, pero vender todo no está garantizado.' },
      { label: 'No hacerlo todavía', consequence: 'Conservas tus 50 K y sigues investigando.', explanation: 'No actuar también puede ser una decisión razonable cuando falta información.' },
      { label: 'Empezar con una parte', consequence: 'Arriesgas menos y puedes aprender con una prueba.', explanation: 'Una prueba pequeña reduce el riesgo, aunque también limita la ganancia inicial.' },
    ], explanation: 'Una oportunidad combina ganancia potencial, riesgo, tiempo e información incompleta.',
  },
  {
    id: 'creator-plan-project', level: 'creador', title: 'Planifica un pequeño proyecto', subtitle: 'Convierte una idea en una simulación.', emoji: '🚀', xp: 25,
    scene: 'Tienes una idea para vender algo sencillo. Es una simulación: no necesitas usar datos ni dinero reales.',
    choices: [
      { label: 'Definir qué necesito y cuánto costaría', consequence: 'Obtienes una estimación de recursos y costos.', explanation: 'Antes de fijar un precio conviene entender qué necesitas para crear la propuesta.' },
      { label: 'Definir precio y cómo probar la idea', consequence: 'Puedes comparar el precio con el costo y observar si hay interés.', explanation: 'Una prueba ayuda a aprender antes de comprometer todos los recursos.' },
      { label: 'Pensar qué podría salir mal y cuándo evaluar', consequence: 'Creas señales para decidir si continuar, ajustar o detenerte.', explanation: 'Anticipar riesgos y definir un momento de revisión mejora el plan.' },
    ], explanation: 'Un proyecto conecta recursos, costo, precio, riesgos y una forma clara de evaluar el resultado.',
  },
];

export function getLessonsForLevel(level: KivunoLevel) {
  return lessonCatalog.filter((lesson) => lesson.level === level);
}

const legacyLessonIds: Record<string, string> = {
  money: 'explorer-money-basics',
  saving: 'explorer-save-for-later',
  'need-or-want': 'explorer-needs-and-wants',
};

export function migrateLessonIds(ids: string[]) {
  return [...new Set(ids.map((id) => legacyLessonIds[id] ?? id))];
}
