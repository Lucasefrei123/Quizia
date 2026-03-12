import readline from "readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

const theme = await ask("Thème     : ");
const difficulty = await ask("Difficulté (facile / moyen / difficile) : ");
rl.close();

console.log("\nAppel en cours...\n");

const res = await fetch("http://localhost:3000/api/v1/quiz", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ theme, difficulty }),
});

const data = await res.json();

if (!res.ok) {
  console.error("Erreur :", data.error ?? data);
  process.exit(1);
}

console.log(`${data.questions.length} questions reçues\n`);
data.questions.forEach((q) => {
  console.log(`Q${q.id}. ${q.question}`);
  q.options.forEach((opt, i) => {
    const marker = i === q.correctIndex ? "✓" : " ";
    console.log(`   [${marker}] ${opt}`);
  });
  console.log();
});
