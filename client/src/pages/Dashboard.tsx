import { useEffect, useState } from "react"
import { getMotivationalMessage } from "../assets/assets"
import { useAppContext } from "../context/AppContext"
import { type FoodEntry, type ActivityEntry } from "../types"
import Card from "../components/ui/Card"
import ProgressBar from "../components/ui/ProgressBar"
import { 
  Flame, 
  Utensils, 
  Activity as ActivityIcon, 
  Zap, 
  TrendingUp, 
  Scale 
} from "lucide-react"
import CaloriesChart from "../assets/CaloriesChart"

const Dashboard = () => {
  const { user, allActivityLogs, allFoodLogs } = useAppContext()
  const [todayFood, setTodayFood] = useState<FoodEntry[]>([])
  const [todayActivity, setTodayActivity] = useState<ActivityEntry[]>([])
  
  const DAILY_CALORIE_LIMIT = Number(user?.dailyCalorieIntake) || 2000 
  const DAILY_BURN_GOAL = Number(user?.dailyCalorieBurn) || 400

  // 1. SMART FILTERING: Logic to match "Today" precisely with Strapi ISO dates
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    
    const filteredFood = allFoodLogs.filter(f => {
        const dateStr = f.date || f.createdAt?.split('T')[0];
        return dateStr === today;
    })
    
    const filteredActivity = allActivityLogs.filter(a => {
        const dateStr = a.date || a.createdAt?.split('T')[0];
        return dateStr === today;
    })

    setTodayFood(filteredFood)
    setTodayActivity(filteredActivity)
  }, [allActivityLogs, allFoodLogs])

  // 2. SAFETY MATH: Force Number conversion to prevent NaN
  const totalCaloriesConsumed = todayFood.reduce((sum, entry) => {
    // Note: Using 'calorie' (singular) to match your FoodLog.tsx logic
    return sum + (Number(entry.calorie) || 0)
  }, 0)

  const totalBurnedCalories = todayActivity.reduce((sum, entry) => {
    // Note: Check if your Activity API uses 'calories' or 'calorie'
    return sum + (Number(entry.calorie) || 0)
  }, 0)

  const remainingCalories = DAILY_CALORIE_LIMIT - totalCaloriesConsumed
  const totalActivityMinutes = todayActivity.reduce((sum, entry) => sum + (Number(entry.duration) || 0), 0)
  
  const motivation = getMotivationalMessage(totalCaloriesConsumed, totalActivityMinutes, DAILY_CALORIE_LIMIT)
  
  // BMI Calculation with fallback
  const bmi = user?.weight && user?.height 
    ? (Number(user.weight) / ((Number(user.height) / 100) ** 2)).toFixed(1) 
    : "0.0"

  return (
    <div className="flex-1 min-h-screen bg-slate-50 dark:bg-[#030712] transition-colors duration-200 pb-6">
      
      {/* Header Section */}
      <div className="bg-emerald-500 dark:bg-emerald-600 text-white p-4 pt-6 pb-16 rounded-b-3xl shadow-md mb-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-emerald-100 text-[9px] font-bold uppercase tracking-wider opacity-90">Overview</p>
          <h1 className="text-xl font-bold mt-0.5 tracking-tight">Welcome, {user?.username || 'Warrior'}</h1>
          
          <div className="mt-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-2 px-3 flex items-center gap-3 w-fit shadow-lg">
            <div className="w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center text-sm shadow-md">🔥</div>
            <p className="text-[11px] font-semibold tracking-wide">{motivation.text}</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-10 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-4">
          <Card className="p-4 bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 shadow-sm">
            {/* Consumed Section */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <Utensils className="w-4 h-4 text-orange-500"/>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 dark:text-gray-400 uppercase font-bold leading-none">Consumed</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white leading-tight">{totalCaloriesConsumed}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 dark:text-gray-400 uppercase font-bold leading-none">Limit</p>
                <p className="text-md font-bold text-slate-400 dark:text-gray-600 leading-tight">{DAILY_CALORIE_LIMIT}</p>
              </div>
            </div>
            
            <div className="h-1.5 mb-2">
               <ProgressBar value={totalCaloriesConsumed} max={DAILY_CALORIE_LIMIT} color="bg-orange-500" />
            </div>
            
            <div className="flex justify-between items-center text-[9px] font-bold mb-3">
              <span className={remainingCalories >= 0 ? "text-emerald-500" : "text-red-500"}>
                {remainingCalories >= 0 ? `${remainingCalories} kcal left` : `${Math.abs(remainingCalories)} over limit`}
              </span>
              <span className="text-slate-400">
                {DAILY_CALORIE_LIMIT > 0 ? Math.round((totalCaloriesConsumed / DAILY_CALORIE_LIMIT) * 100) : 0}%
              </span>
            </div>

            <div className="border-t border-slate-100 dark:border-gray-800/50 my-3"></div>

            {/* Burned Section */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-blue-500"/>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 dark:text-gray-400 uppercase font-bold leading-none">Burned</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white leading-tight">{totalBurnedCalories}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 dark:text-gray-400 uppercase font-bold leading-none">Burn Goal</p>
                <p className="text-md font-bold text-slate-400 dark:text-gray-600 leading-tight">{DAILY_BURN_GOAL}</p>
              </div>
            </div>

            <div className="h-1.5">
               <ProgressBar value={totalBurnedCalories} max={DAILY_BURN_GOAL} color="bg-blue-500" />
            </div>
          </Card>

          {/* Activity Mini Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center"><ActivityIcon className="w-4 h-4 text-blue-500" /></div>
                <span className="text-[9px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest">Active</span>
              </div>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{totalActivityMinutes} <span className="text-[10px] font-normal text-slate-400">min</span></p>
            </Card>
            <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center"><Zap className="w-4 h-4 text-purple-500" /></div>
                <span className="text-[9px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest">Workouts</span>
              </div>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{todayActivity.length} <span className="text-[10px] font-normal text-slate-400">total</span></p>
            </Card>
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-3 flex items-start gap-3 shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-gray-800 flex items-center justify-center shrink-0"><TrendingUp className="text-emerald-500 size-4" /></div>
            <div>
              <p className="text-[8px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-widest mb-1">Goal</p>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white capitalize">{user?.goal} weight</h3>
            </div>
          </Card>

          <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center"><Scale className="text-white size-4" /></div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">Metrics</h3>
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Weight</span><span className="text-slate-900 dark:text-white font-bold">{user?.weight} kg</span></div>
              <div className="flex justify-between text-xs border-t border-slate-100 dark:border-gray-800 pt-2"><span className="text-slate-500">Height</span><span className="text-slate-900 dark:text-white font-bold">{user?.height} cm</span></div>
              <div className="pt-2">
                <div className="flex justify-between items-center mb-1"><span className="text-[9px] text-slate-400 font-black uppercase">BMI Score</span><span className="text-emerald-500 text-xs font-bold">{bmi}</span></div>
                <div className="h-1 w-full bg-slate-100 dark:bg-gray-800 rounded-full flex overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: '30%' }}></div>
                  <div className="h-full bg-emerald-500" style={{ width: '40%' }}></div>
                  <div className="h-full bg-orange-500" style={{ width: '30%' }}></div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Weekly Chart */}
        <div className="lg:col-span-12">
          <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-4 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-4">Weekly Activity</h3>
            <div className="h-44 w-full"><CaloriesChart /></div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Dashboard