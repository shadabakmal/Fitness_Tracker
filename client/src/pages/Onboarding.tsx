import { useState } from "react"
import { PersonStanding, User, Scale, Target, ArrowRight, ArrowLeft, Info } from "lucide-react"
import { toast } from "react-hot-toast"
import { useAppContext } from "../context/AppContext"

export const Onboarding = () => {
  const { updateUser, setOnboardingCompleted } = useAppContext()
  const [step, setStep] = useState(1)

  // State
  const [age, setAge] = useState<number>(0)
  const [weight, setWeight] = useState<number>(0)
  const [height, setHeight] = useState<number>(0)
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain")
  const [dailyCalorieIntake, setDailyCalorieIntake] = useState(2000)
  const [dailyCalorieBurn, setDailyCalorieBurn] = useState(400)

  const handleNext = async () => {
    if (step === 1) {
      if (age <= 0) return toast.error("Please enter your age")
      setStep(2)
      return
    }
    if (step === 2) {
      if (weight <= 0) return toast.error("Please enter your weight")
      setStep(3)
      return
    }
    if (step === 3) {
      try {
        // Aligned with your AppContext logic: Wait for the update to hit the API
        await updateUser({ 
          age, 
          weight, 
          height: height > 0 ? height : null, // Handle optional height
          goal, 
          dailyCalorieIntake, 
          dailyCalorieBurn 
        })
        
        // Only set completed if the API call succeeds
        setOnboardingCompleted(true)
        toast.success("Welcome to FitTrack!")
      } catch (error: any) {
        // If the API call fails, toast will show the error (handled in context)
        toast.error("Failed to save your profile. Please try again.")
      }
    }
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  return (
    <div className="min-h-screen w-full bg-[#030712] text-white flex flex-col p-8 md:p-16">
      
      {/* Header Area */}
      <div className="max-w-4xl w-full mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-[#10b981] rounded-lg flex items-center justify-center">
            <PersonStanding size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">FitTrack</h1>
        </div>
        <p className="text-gray-400 text-lg">Let's personalize your experience</p>

        {/* Segmented Progress Bar */}
        <div className="flex gap-2 mt-8 mb-2">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${s <= step ? 'bg-[#10b981]' : 'bg-gray-800'}`} 
            />
          ))}
        </div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Step {step} of 3</p>
      </div>

      {/* Main Content Area */}
      <main className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-start mt-12">
        
        <div className="flex items-start gap-4 mb-8">
          <div className="p-3 bg-gray-900/50 border border-gray-800 rounded-xl">
            {step === 1 && <User className="text-[#10b981]" size={24} />}
            {step === 2 && <Scale className="text-[#10b981]" size={24} />}
            {step === 3 && <Target className="text-[#10b981]" size={24} />}
          </div>
          <div>
            <h2 className="text-2xl font-semibold">
              {step === 1 && "How old are you?"}
              {step === 2 && "Your measurements"}
              {step === 3 && "What's your goal?"}
            </h2>
            <p className="text-gray-500 mt-1">
              {step === 1 && "This helps us calculate your needs"}
              {step === 2 && "Help us track your progress"}
              {step === 3 && "We'll tailor your experience"}
            </p>
          </div>
        </div>

        <div className="max-w-xl space-y-8">
          {step === 1 && (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <label className="text-sm font-medium text-gray-300">Age <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={age || ""}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full bg-[#1f2937]/50 border border-gray-700 rounded-xl p-4 focus:ring-2 focus:ring-[#10b981] outline-none transition-all"
                placeholder="0"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Weight (kg) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={weight || ""}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full bg-[#1f2937]/50 border border-[#10b981] rounded-xl p-4 focus:ring-2 focus:ring-[#10b981] outline-none"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Height (cm) - Optional</label>
                <input
                  type="number"
                  value={height || ""}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full bg-[#1f2937]/50 border border-gray-700 rounded-xl p-4 outline-none"
                  placeholder="0"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid gap-3">
                {["lose", "maintain", "gain"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGoal(g as any)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      goal === g ? "bg-emerald-500/10 border-emerald-500 text-white" : "bg-gray-900/50 border-gray-800 text-gray-400 hover:bg-gray-800"
                    }`}
                  >
                    {g === "lose" && "Lose Weight"}
                    {g === "maintain" && "Maintain Weight"}
                    {g === "gain" && "Gain Muscle"}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500">Daily Targets</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      Daily Calorie Intake <Info size={14} />
                    </div>
                    <span className="text-[#10b981] font-mono">{dailyCalorieIntake} kcal</span>
                  </div>
                  <input 
                    type="range" min="1500" max="3500" value={dailyCalorieIntake}
                    onChange={(e) => setDailyCalorieIntake(Number(e.target.value))}
                    className="w-full accent-[#10b981] bg-gray-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      Daily Calorie Burn <Info size={14} />
                    </div>
                    <span className="text-[#10b981] font-mono">{dailyCalorieBurn} kcal</span>
                  </div>
                  <input 
                    type="range" min="100" max="1000" value={dailyCalorieBurn}
                    onChange={(e) => setDailyCalorieBurn(Number(e.target.value))}
                    className="w-full accent-[#10b981] bg-gray-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Navigation */}
      <footer className="max-w-4xl w-full mx-auto py-8 flex justify-end gap-4">
        {step > 1 && (
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 transition-colors font-medium"
          >
            <ArrowLeft size={18} /> Back
          </button>
        )}
        <button 
          onClick={handleNext}
          className="flex items-center gap-2 px-8 py-3 rounded-xl bg-[#10b981] hover:bg-[#059669] transition-colors font-medium text-black"
        >
          {step === 3 ? "Get Started" : "Continue"} <ArrowRight size={18} />
        </button>
      </footer>
    </div>
  )
}