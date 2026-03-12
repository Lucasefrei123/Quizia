import Timer from "@/components/custom/timer";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logoTitle from "@/assets/logo-title.png";

const glassCard = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.15)",
};

export default function QuizPage() {
  const { state } = useLocation();
  const theme = state?.theme ?? "Culture générale";
  const difficulty = state?.difficulty ?? "moyen";

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetch("/api/v1/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme, difficulty }),
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) throw new Error(data.error);
        setQuestions(data.questions);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    return () => { cancelled = true; controller.abort(); };
  }, []);

  function handleNext() {
    const currentQ = questions[currentQuestion];
    const isCorrect = selected === currentQ.correctIndex;
    const newAnswers = [...answers, { questionId: currentQ.id, selected, isCorrect }];
    setScore(isCorrect ? score + 1 : score);
    setAnswers(newAnswers);
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  }

  // --- Chargement ---
  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen gap-6">
        <img src={logoTitle} alt="Quizia" className="w-40 opacity-80" />
        <div className="w-10 h-10 border-4 border-white/20 border-t-yellow-400 rounded-full animate-spin" />
        <p className="text-white/50 text-sm">Génération du quiz en cours…</p>
      </main>
    );
  }

  // --- Erreur ---
  if (error) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen gap-4 px-6">
        <p className="text-red-400 font-medium">Erreur : {error}</p>
        <Link to="/home">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">Retour</Button>
        </Link>
      </main>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion) / questions.length) * 100;

  // --- Correction ---
  if (showCorrection) {
    return (
      <main className="max-w-xl mx-auto flex flex-col min-h-screen px-6 py-8 gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-1">Correction</h1>
          <p className="text-white/50 text-sm">{score}/{questions.length} bonnes réponses</p>
        </div>

        <div className="flex flex-col gap-5">
          {questions.map((q, i) => {
            const ans = answers[i];
            return (
              <div key={q.id} className="flex flex-col gap-2 rounded-2xl p-4" style={glassCard}>
                <p className="text-white text-sm font-medium leading-snug">
                  <span className="text-yellow-400 font-bold mr-2">Q{i + 1}.</span>
                  {q.question}
                </p>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {q.options.map((opt, idx) => {
                    const isCorrect = idx === q.correctIndex;
                    const isSelected = idx === ans.selected;
                    let style = "border-white/10 text-white/40";
                    if (isCorrect) style = "bg-green-500/20 border-green-400/60 text-green-300 font-semibold";
                    else if (isSelected && !isCorrect) style = "bg-red-500/20 border-red-400/60 text-red-300 line-through";
                    return (
                      <div key={idx} className={`px-3 py-2 rounded-lg border text-sm ${style}`}>
                        {opt}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <Link to="/home" className="w-full">
          <Button className="w-full font-bold bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-purple-900 border-0">
            Retour à l'accueil
          </Button>
        </Link>
      </main>
    );
  }

  // --- Résultats ---
  if (showResult) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <main className="max-w-xl mx-auto flex flex-col items-center justify-center min-h-screen px-6 gap-6">
        <img src={logoTitle} alt="Quizia" className="w-36" />

        <div className="w-full rounded-2xl p-6 text-center" style={glassCard}>
          <p className="text-6xl font-bold text-yellow-400 mb-1">{score}<span className="text-white/40 text-3xl">/{questions.length}</span></p>
          <p className="text-white/60 text-sm">{pct}% de bonnes réponses</p>
        </div>

        <div className="w-full flex flex-col gap-2">
          {answers.map((ans, i) => (
            <div
              key={i}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm
                ${ans.isCorrect
                  ? "bg-green-500/15 border-green-400/40 text-green-300"
                  : "bg-red-500/15 border-red-400/40 text-red-300"
                }`}
            >
              <span>Question {i + 1}</span>
              <span className="font-semibold">{ans.isCorrect ? "✓ Correct" : "✗ Incorrect"}</span>
            </div>
          ))}
        </div>

        <div className="w-full flex flex-col gap-3">
          <Button
            className="w-full border-white/20 text-white bg-white/10 hover:bg-white/15"
            variant="outline"
            onClick={() => setShowCorrection(true)}
          >
            Voir la correction
          </Button>
          <Link to="/home" className="w-full">
            <Button className="w-full font-bold bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-purple-900 border-0">
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  // --- Quiz ---
  return (
    <main className="quiz-container max-w-xl mx-auto flex flex-col min-h-screen px-6 py-6 gap-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <span className="text-white/60 text-sm font-medium">
          {currentQuestion + 1} <span className="text-white/30">/ {questions.length}</span>
        </span>
        <Timer />
      </div>

      {/* Barre de progression */}
      <div className="w-full h-1.5 rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question */}
      <div className="rounded-2xl p-5 flex-1 flex items-center" style={glassCard}>
        <p className="text-white text-lg font-semibold leading-snug">{question.question}</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {question.options.map((optionText, index) => (
          <button
            key={index}
            onClick={() => setSelected(index)}
            className={`h-28 rounded-2xl border p-3 text-sm font-medium text-center transition-all duration-200 leading-snug
              ${selected === index
                ? "border-yellow-400 bg-yellow-400/15 text-white shadow-lg shadow-yellow-400/20 scale-[1.02]"
                : "border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:bg-white/10"
              }`}
          >
            {optionText}
          </button>
        ))}
      </div>

      {/* Bouton suivant */}
      <Button
        className="w-full font-bold py-5 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-purple-900 border-0 disabled:opacity-30 disabled:cursor-not-allowed"
        disabled={selected === null}
        onClick={handleNext}
      >
        {currentQuestion === questions.length - 1 ? "Terminer" : "Suivant →"}
      </Button>

    </main>
  );
}
