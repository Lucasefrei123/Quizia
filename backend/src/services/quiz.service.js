import dotenv from "dotenv";
import OpenAI from "openai";
import ErrorManager from "../errors/api.errors.js";

dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const DIFFICULTY_INSTRUCTIONS = {
  facile: "Questions directes sur des faits très connus. Distracteurs clairement différents de la bonne réponse.",
  moyen: "Questions sur des détails moins évidents. Distracteurs réalistes pouvant tromper un novice.",
  difficile: "Questions précises sur des détails pointus. Distracteurs très proches de la bonne réponse (chiffre voisin, date proche, nom similaire). L'utilisateur doit avoir une maîtrise experte pour répondre.",
};

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export async function generateQuiz(theme, difficulty = "moyen") {
  const count = 10;
  const difficultyInstruction = DIFFICULTY_INSTRUCTIONS[difficulty] ?? DIFFICULTY_INSTRUCTIONS.moyen;

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.7,
    max_tokens: 4000,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `Tu es un expert en création de quiz. Tu génères uniquement des faits vérifiés et certains à 100%.

RÈGLES ABSOLUES:
1. Chaque fait doit être universellement reconnu et vérifiable — zéro hallucination, zéro approximation.
2. Chaque question teste un fait différent — zéro doublon, zéro paraphrase.
3. Les 3 mauvaises réponses sont de MÊME NATURE que la bonne (4 années, OU 4 noms, OU 4 lieux — jamais un mélange).
4. La bonne réponse ne doit pas apparaître dans le texte de la question.
5. Si tu n'es pas certain à 100% d'un fait, ne l'utilise pas.`,
      },
      {
        role: "user",
        content: `Génère EXACTEMENT ${count} questions de quiz QCM en JSON.

Thème: ${theme}
Difficulté: ${difficulty} — ${difficultyInstruction}

FORMAT JSON OBLIGATOIRE:
{
  "questions": [
    {
      "id": 1,
      "question": "Texte de la question ?",
      "correctAnswer": "La bonne réponse",
      "wrongAnswers": ["Mauvaise réponse 1", "Mauvaise réponse 2", "Mauvaise réponse 3"]
    }
  ]
}

- "correctAnswer" est la seule bonne réponse, vérifiée à 100%.
- "wrongAnswers" contient exactement 3 mauvaises réponses plausibles.
- Génère exactement ${count} questions.`,
      },
    ],
  });

  const raw = JSON.parse(response.choices[0].message.content);

  const validation = validateRawQuiz(raw.questions);
  if (!validation.valid) {
    throw new ErrorManager.ValidatorError(
      `Quiz validation failed: ${validation.errors.join(", ")}`
    );
  }

  // Mélange côté serveur : on place la bonne réponse à un index aléatoire
  const questions = raw.questions.map((q) => {
    const options = shuffle([q.correctAnswer, ...q.wrongAnswers]);
    const correctIndex = options.indexOf(q.correctAnswer);
    return { id: q.id, question: q.question, options, correctIndex };
  });

  return { questions };
}

function validateRawQuiz(questions) {
  const errors = [];

  if (!Array.isArray(questions)) {
    return { valid: false, errors: ["'questions' doit être un tableau"] };
  }

  questions.forEach((q, i) => {
    const label = `Question ${i + 1}`;
    if (!q.question || q.question.trim() === "") errors.push(`${label}: texte vide`);
    if (!q.correctAnswer || q.correctAnswer.trim() === "") errors.push(`${label}: correctAnswer manquant`);
    if (!Array.isArray(q.wrongAnswers) || q.wrongAnswers.length !== 3)
      errors.push(`${label}: doit avoir exactement 3 wrongAnswers`);
  });

  return { valid: errors.length === 0, errors };
}
