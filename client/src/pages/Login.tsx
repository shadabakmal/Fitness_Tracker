import { AtSignIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon, PersonStanding } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAppContext } from "../context/AppContext"
import { toast } from "react-hot-toast"

const Login = () => {
  const [state, setState] = useState<'login' | 'sign up'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const { login, signup, user, onboardingCompleted, isUserFetched } = useAppContext()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      if (state === 'login') {
        await login({ email, password })
        toast.success("Welcome back!")
      } else {
        await signup({ username, email, password })
        toast.success("Account created!")
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.error?.message || "Something went wrong."
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (isUserFetched && user) {
      if (!onboardingCompleted) navigate("/onboarding")
      else navigate("/")
    }
  }, [user, onboardingCompleted, isUserFetched, navigate])

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#030712] px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 bg-[#10b981] rounded-xl flex items-center justify-center">
            <PersonStanding className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">FitTrack</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#0f172a]/30 p-8 rounded-2xl border border-gray-800 shadow-xl backdrop-blur-sm">
          <h2 className="text-3xl font-bold text-white tracking-tight">
            {state === "login" ? "Sign In" : "Create Account"}
          </h2>
          <p className="text-gray-400 text-sm mt-2">
            {state === "login" ? "Welcome back to your journey." : "Join FitTrack today."}
          </p>

          <div className="space-y-5 mt-8">
            {state !== "login" && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Username</label>
                <div className="relative">
                  <AtSignIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    type="text" 
                    required 
                    className="login-input" 
                    placeholder="username" 
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
               <label className="text-sm font-medium text-gray-300">Email</label>
               <div className="relative">
                 <MailIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                 <input 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    type="email" 
                    required 
                    className="login-input" 
                    placeholder="email@example.com" 
                  />
               </div>
            </div>

            <div className="space-y-2">
               <label className="text-sm font-medium text-gray-300">Password</label>
               <div className="relative">
                 <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                 <input 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    type={showPassword ? "text" : "password"} 
                    required 
                    className="login-input pr-12" 
                    placeholder="••••••••"
                  />
                  
                  {/* Password Toggle Button */}
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white p-1 transition-colors"
                  >
                    {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
               </div>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="login-button mt-8 w-full">
            {isSubmitting ? "Processing..." : state === "login" ? "Sign In" : "Get Started"}
          </button>

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">{state === "login" ? "New here?" : "Already a member?"}</span>
            <button 
              type="button" 
              onClick={() => setState(state === "login" ? "sign up" : "login")} 
              className="ml-2 text-[#10b981] font-semibold hover:underline"
            >
              {state === "login" ? "Create Account" : "Sign In"}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default Login