import { generateQuiz } from "../services/quiz.service.js";
import ErrorManager from "../errors/api.errors.js";

export async function getQuizQuestions(req, res, next) {
  try {
    const { theme = "Fortnite", difficulty = "moyen", count = 20 } = req.query;
    const result = await generateQuiz(theme, difficulty, Number(count));
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function generateQuizHandler(req, res, next) {
  try {
    const { theme, difficulty = "moyen" } = req.body;
    if (!theme) throw new ErrorManager.ValidatorError("Le champ 'theme' est requis.");
    const result = await generateQuiz(theme, difficulty);
    res.json(result);
  } catch (error) {
    next(error);
  }
}