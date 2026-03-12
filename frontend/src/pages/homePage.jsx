import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import logoTitle from "@/assets/logo-title.png"
import "../styles/pages/homePage.css"

const DIFFICULTIES = ["facile", "moyen", "difficile"]

function HomePage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState("")
  const [difficulty, setDifficulty] = useState("moyen")

  function handleSubmit(e) {
    e.preventDefault()
    if (!category.trim()) return
    navigate("/quiz", { state: { theme: category, difficulty } })
  }

  return (
    <section className="home-container">
      <div className="w-full max-w-md flex flex-col items-center gap-8">

        <img src={logoTitle} alt="Quizia" className="w-56" />

        <form onSubmit={handleSubmit} className="w-full">
          <div
            className="w-full rounded-2xl p-6 flex flex-col gap-5"
            style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.15)" }}
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="category" className="text-sm font-semibold text-white/80 uppercase tracking-wide">
                Thème
              </label>
              <Input
                id="category"
                placeholder="Minecraft, Histoire, Science…"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus-visible:ring-yellow-400"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-white/80 uppercase tracking-wide">
                Difficulté
              </span>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`py-2 rounded-xl text-sm font-semibold capitalize transition-all duration-200 border
                      ${difficulty === d
                        ? "bg-yellow-400 border-yellow-400 text-purple-900 shadow-lg shadow-yellow-400/30"
                        : "bg-white/10 border-white/20 text-white/70 hover:bg-white/15"
                      }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full mt-1 font-bold text-base py-5 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-purple-900 border-0 shadow-lg shadow-yellow-400/20"
            >
              Lancer le quiz
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default HomePage
