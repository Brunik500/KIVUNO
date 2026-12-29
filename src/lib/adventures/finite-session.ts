export const ADVENTURE_SESSION_LENGTH = 5 as const;
export const ADVENTURE_SESSION_VERSION = 3 as const;

export type AdventureDifficulty = 'initial' | 'intermediate' | 'advanced';
export type AdventureSessionStatus = 'in-progress' | 'completed';

export type AdventureExercise = {
  id: string; contextId: string; context: string; product: string; quantity: number;
  unitPrice: number; availableMoney: number; price: number; payment: number;
  difficulty: AdventureDifficulty; supportHint?: string; explanation: string;
};
export type AdventureResponse = { exerciseId: string; answer: number; correct: boolean; feedback: string };
export type AdventureSession = {
  version: typeof ADVENTURE_SESSION_VERSION; activityId: 'E1-C05'; seed: number;
  rewardEligible: boolean;
  totalExercises: typeof ADVENTURE_SESSION_LENGTH; currentIndex: number; status: AdventureSessionStatus;
  difficulty: AdventureDifficulty; consecutiveCorrect: number; consecutiveErrors: number;
  reinforcementActive: boolean; exercises: AdventureExercise[]; responses: AdventureResponse[];
};
export type SessionSummary = { correctCount: number; incorrectCount: number; resolvedCount: number };
export type SubmitOutcome =
  | { accepted: false; reason: 'empty' | 'invalid' | 'already-answered' | 'session-complete'; session: AdventureSession }
  | { accepted: true; correct: boolean; feedback: string; session: AdventureSession };

const contexts = [
  { id: 'market-apples', destination: 'a la feria', article: 'una', singular: 'manzana', plural: 'manzanas', emoji: '🍎' },
  { id: 'bookshop-notebook', destination: 'a la librería', article: 'un', singular: 'cuaderno', plural: 'cuadernos', emoji: '📓' },
  { id: 'kiosk-juice', destination: 'al kiosco', article: 'un', singular: 'jugo', plural: 'jugos', emoji: '🧃' },
  { id: 'bakery-bread', destination: 'a la panadería', article: 'un', singular: 'pan', plural: 'panes', emoji: '🥖' },
  { id: 'stationery-pencils', destination: 'a la papelería', article: 'un', singular: 'lápiz', plural: 'lápices', emoji: '✏️' },
  { id: 'market-milk', destination: 'al almacén', article: 'una', singular: 'leche', plural: 'leches', emoji: '🥛' },
  { id: 'toyshop-ball', destination: 'a la tienda de juguetes', article: 'una', singular: 'pelota', plural: 'pelotas', emoji: '⚽' },
  { id: 'fruit-stand-pears', destination: 'al puesto de frutas', article: 'una', singular: 'pera', plural: 'peras', emoji: '🍐' },
] as const;
const unitPricesByDifficulty: Record<AdventureDifficulty, readonly number[]> = {
  initial: [3, 4, 5, 6, 7], intermediate: [5, 6, 7, 8, 9], advanced: [3, 4, 5, 6],
};
const paymentOffsets = [0, 2, 3, 5, 7] as const;
const availableOffsets = [0, 2, 4, 5] as const;
const difficulties: readonly AdventureDifficulty[] = ['initial', 'intermediate', 'advanced'];
const positiveModulo = (value: number, modulo: number) => ((value % modulo) + modulo) % modulo;

function makeExercise(seed: number, index: number, difficulty: AdventureDifficulty, reinforcementActive: boolean): AdventureExercise {
  const context = contexts[positiveModulo(seed + index, contexts.length)];
  const prices = unitPricesByDifficulty[difficulty];
  const unitPrice = prices[positiveModulo(seed + index * 2, prices.length)];
  const quantity = difficulty === 'advanced' ? 2 + positiveModulo(seed + index, 2) : 1;
  const price = unitPrice * quantity;
  const payment = price + paymentOffsets[positiveModulo(seed + index, paymentOffsets.length)];
  const availableMoney = payment + availableOffsets[positiveModulo(seed + index * 3, availableOffsets.length)];
  const product = quantity === 1 ? context.singular : context.plural;
  const purchase = quantity === 1
    ? `Eliges ${context.article} ${product}.`
    : `Eliges ${quantity} ${product}, a ${unitPrice} K cada uno.`;
  const total = quantity === 1 ? `Cuesta ${price} K en total.` : `Los ${quantity} productos cuestan ${price} K en total.`;
  const story = `${context.emoji} Vas ${context.destination} con ${availableMoney} K. ${purchase} ${total} Pagas ${payment} K al vendedor.`;
  return {
    id: `e1-c05-v2-${context.id}-q${quantity}-u${unitPrice}-p${price}-pay${payment}-have${availableMoney}-${difficulty}`,
    contextId: context.id, context: story, product, quantity, unitPrice, availableMoney, price, payment, difficulty,
    ...(reinforcementActive ? { supportHint: 'Piensa en la parte del dinero entregado que sobra después de pagar la compra.' } : {}),
    explanation: 'Para calcular el vuelto, resta el precio total a la cantidad que entregaste. Si pagas justo, el vuelto es cero.',
  };
}

export function createAdventureSession(seed: number, rewardEligible = true): AdventureSession {
  if (!Number.isSafeInteger(seed)) throw new Error('La semilla de sesión debe ser un entero seguro.');
  return {
    version: ADVENTURE_SESSION_VERSION, activityId: 'E1-C05', seed, rewardEligible,
    totalExercises: ADVENTURE_SESSION_LENGTH, currentIndex: 0, status: 'in-progress', difficulty: 'initial',
    consecutiveCorrect: 0, consecutiveErrors: 0, reinforcementActive: false,
    exercises: [makeExercise(seed, 0, 'initial', false)], responses: [],
  };
}

function parseAnswer(rawAnswer: string | number): { value?: number; reason?: 'empty' | 'invalid' } {
  if (typeof rawAnswer === 'string') {
    const trimmed = rawAnswer.trim();
    if (!trimmed) return { reason: 'empty' };
    if (!/^\d+$/.test(trimmed)) return { reason: 'invalid' };
    const value = Number(trimmed);
    return Number.isSafeInteger(value) ? { value } : { reason: 'invalid' };
  }
  return Number.isSafeInteger(rawAnswer) && rawAnswer >= 0 ? { value: rawAnswer } : { reason: 'invalid' };
}

function updateDifficulty(session: AdventureSession, correct: boolean) {
  let consecutiveCorrect = correct ? session.consecutiveCorrect + 1 : 0;
  let consecutiveErrors = correct ? 0 : session.consecutiveErrors + 1;
  let difficulty = session.difficulty;
  let reinforcementActive = correct ? false : session.reinforcementActive;
  if (consecutiveCorrect >= 3) {
    difficulty = difficulties[Math.min(difficulties.indexOf(difficulty) + 1, difficulties.length - 1)];
    consecutiveCorrect = 0; consecutiveErrors = 0; reinforcementActive = false;
  } else if (consecutiveErrors >= 2) {
    difficulty = difficulties[Math.max(difficulties.indexOf(difficulty) - 1, 0)];
    consecutiveCorrect = 0; consecutiveErrors = 0; reinforcementActive = true;
  }
  return { consecutiveCorrect, consecutiveErrors, difficulty, reinforcementActive };
}

export function submitAdventureAnswer(session: AdventureSession, rawAnswer: string | number): SubmitOutcome {
  if (session.status === 'completed') return { accepted: false, reason: 'session-complete', session };
  if (session.responses.length > session.currentIndex) return { accepted: false, reason: 'already-answered', session };
  const parsed = parseAnswer(rawAnswer);
  if (parsed.reason) return { accepted: false, reason: parsed.reason, session };
  const exercise = session.exercises[session.currentIndex];
  if (!exercise) return { accepted: false, reason: 'session-complete', session };
  const change = exercise.payment - exercise.price;
  const correct = parsed.value === change;
  const operation = `${exercise.payment} K − ${exercise.price} K = ${change} K`;
  const feedback = correct
    ? `¡Correcto! ${operation} de vuelto.`
    : `El vuelto correcto es ${change} K. ${operation}. ${exercise.explanation}`;
  const response: AdventureResponse = { exerciseId: exercise.id, answer: parsed.value!, correct, feedback };
  const responses = [...session.responses, response];
  return {
    accepted: true, correct, feedback,
    session: { ...session, ...updateDifficulty(session, correct), responses, status: responses.length === ADVENTURE_SESSION_LENGTH ? 'completed' : 'in-progress' },
  };
}

export function continueAdventureSession(session: AdventureSession): AdventureSession {
  if (session.status === 'completed' || session.responses.length !== session.currentIndex + 1) return session;
  const nextIndex = session.currentIndex + 1;
  if (nextIndex >= ADVENTURE_SESSION_LENGTH) return session;
  const exercise = makeExercise(session.seed, nextIndex, session.difficulty, session.reinforcementActive);
  if (session.exercises.some(({ id }) => id === exercise.id)) throw new Error('La sesión generó una variante repetida.');
  return { ...session, currentIndex: nextIndex, exercises: [...session.exercises, exercise] };
}

export function getAdventureSessionSummary(session: AdventureSession): SessionSummary {
  return { correctCount: session.responses.filter(({ correct }) => correct).length, incorrectCount: session.responses.filter(({ correct }) => !correct).length, resolvedCount: session.responses.length };
}

export function shouldShowAdventureSummary(session: AdventureSession, summaryRequested: boolean): boolean {
  return session.status === 'completed' && session.responses.length === ADVENTURE_SESSION_LENGTH && summaryRequested;
}

export const serializeAdventureSession = (session: AdventureSession) => JSON.stringify(session);

export function deserializeAdventureSession(serialized: string): AdventureSession {
  let value: unknown;
  try { value = JSON.parse(serialized); } catch { throw new Error('El estado de sesión no contiene JSON válido.'); }
  if (!value || typeof value !== 'object') throw new Error('El estado de sesión no es válido.');
  const session = value as Partial<Omit<AdventureSession, 'version'>> & { version?: number };
  if (
    (session.version !== ADVENTURE_SESSION_VERSION && session.version !== 2) || session.activityId !== 'E1-C05' || !Number.isSafeInteger(session.seed) ||
    (session.version === ADVENTURE_SESSION_VERSION && typeof session.rewardEligible !== 'boolean') ||
    session.totalExercises !== ADVENTURE_SESSION_LENGTH || !Number.isSafeInteger(session.currentIndex) ||
    (session.currentIndex as number) < 0 || (session.currentIndex as number) >= ADVENTURE_SESSION_LENGTH ||
    (session.status !== 'in-progress' && session.status !== 'completed') || !difficulties.includes(session.difficulty as AdventureDifficulty) ||
    !Number.isSafeInteger(session.consecutiveCorrect) || (session.consecutiveCorrect as number) < 0 ||
    !Number.isSafeInteger(session.consecutiveErrors) || (session.consecutiveErrors as number) < 0 ||
    typeof session.reinforcementActive !== 'boolean' || !Array.isArray(session.exercises) || !Array.isArray(session.responses)
  ) throw new Error('El estado de sesión no es compatible.');
  const validExercises = session.exercises.length >= 1 && session.exercises.length <= ADVENTURE_SESSION_LENGTH && session.exercises.every((exercise) =>
    exercise && typeof exercise.id === 'string' && typeof exercise.contextId === 'string' && typeof exercise.context === 'string' &&
    typeof exercise.product === 'string' && exercise.product.length > 0 && Number.isSafeInteger(exercise.quantity) && exercise.quantity >= 1 &&
    Number.isSafeInteger(exercise.unitPrice) && exercise.unitPrice > 0 && Number.isSafeInteger(exercise.price) &&
    exercise.price === exercise.unitPrice * exercise.quantity && Number.isSafeInteger(exercise.payment) && exercise.payment >= exercise.price &&
    Number.isSafeInteger(exercise.availableMoney) && exercise.availableMoney >= exercise.payment && difficulties.includes(exercise.difficulty) &&
    typeof exercise.explanation === 'string'
  );
  const validResponses = session.responses.length <= ADVENTURE_SESSION_LENGTH && session.responses.every((response) =>
    response && typeof response.exerciseId === 'string' && Number.isSafeInteger(response.answer) && response.answer >= 0 &&
    typeof response.correct === 'boolean' && typeof response.feedback === 'string'
  );
  const responseCountMatchesIndex = session.status === 'completed'
    ? session.currentIndex === ADVENTURE_SESSION_LENGTH - 1 && session.responses.length === ADVENTURE_SESSION_LENGTH
    : session.responses.length === session.currentIndex || session.responses.length === (session.currentIndex as number) + 1;
  if (!validExercises || !validResponses || session.exercises.length !== (session.currentIndex as number) + 1 || !responseCountMatchesIndex) {
    throw new Error('El estado de sesión no es compatible.');
  }
  if (new Set(session.exercises.map(({ id }) => id)).size !== session.exercises.length) throw new Error('El estado de sesión contiene variantes repetidas.');
  return {
    ...session,
    version: ADVENTURE_SESSION_VERSION,
    rewardEligible: session.version === 2 ? false : session.rewardEligible,
  } as AdventureSession;
}
