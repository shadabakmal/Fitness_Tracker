import { useEffect, useState } from "react"
import { useAppContext } from "../context/AppContext"
import { useTheme } from "../context/ThemeContext"
import { 
  User as UserIcon, 
  Calendar, 
  Scale, 
  Ruler, 
  Target, 
  LogOut, 
  Edit3,
  Save,
  X,
  Moon as MoonIcon, 
  Sun as SunIcon,
  Utensils,
  Flame
} from "lucide-react"
import Card from "../components/ui/Card"
import Input from "../components/ui/Input"
import Button from "../components/ui/Button"
import { goalLabels, goalOptions } from "../assets/assets"
import type { ProfileFormData, UserData } from "../types"
import { toast } from "react-hot-toast"

export const Profile = () => {
  const { user, logout, updateUser, allFoodLogs, allActivityLogs } = useAppContext();
  const { theme, toggleTheme } = useTheme(); 
  
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState<ProfileFormData>({
    age: 0,
    weight: 0,
    height: 0,
    goal: 'maintain',
    dailyCalorieIntake: 2000,
    dailyCalorieBurn: 400,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        age: user.age || 0,
        weight: user.weight || 0,
        height: user.height || 0,
        goal: (user.goal as "maintain" | "lose" | "gain") || 'maintain',
        dailyCalorieIntake: user.dailyCalorieIntake || 2000,
        dailyCalorieBurn: user.dailyCalorieBurn || 400
      });
    }
  }, [user]);

  if (!user) return null;

  const handleCancel = () => {
    if (user) {
      setFormData({
        age: user.age || 0,
        weight: user.weight || 0,
        height: user.height || 0,
        goal: (user.goal as "maintain" | "lose" | "gain") || 'maintain',
        dailyCalorieIntake: user.dailyCalorieIntake || 2000,
        dailyCalorieBurn: user.dailyCalorieBurn || 400
      });
    }
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUser(formData as Partial<UserData>);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    }
  };

  const profileItems = [
    { label: "Age", value: `${user.age} years`, icon: <Calendar className="text-blue-500" size={14} />, bg: "bg-blue-500/10" },
    { label: "Weight", value: `${user.weight} kg`, icon: <Scale className="text-purple-500" size={14} />, bg: "bg-purple-500/10" },
    { label: "Height", value: `${user.height} cm`, icon: <Ruler className="text-emerald-500" size={14} />, bg: "bg-emerald-500/10" },
    { label: "Goal", value: goalLabels[user.goal as keyof typeof goalLabels] || "Maintain Weight", icon: <Target className="text-orange-500" size={14} />, bg: "bg-orange-500/10" },
    { label: "Intake Goal", value: `${user.dailyCalorieIntake} kcal`, icon: <Utensils className="text-emerald-500" size={14} />, bg: "bg-emerald-500/10" },
    { label: "Burn Goal", value: `${user.dailyCalorieBurn} kcal`, icon: <Flame className="text-orange-500" size={14} />, bg: "bg-orange-500/10" },
  ];

  return (
    <div className="flex-1 min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white p-6 pb-20 transition-colors duration-200">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-6">
          <h1 className="text-lg font-bold tracking-tight">Profile</h1>
          <p className="text-slate-500 text-[11px] font-medium uppercase tracking-wide">Manage your settings</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT SIDE: Profile Info & Form */}
          <div className="lg:col-span-7">
            <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-5 rounded-xl h-fit shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <UserIcon className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold">Your Profile</h2>
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Member since 2026</p>
                  </div>
                </div>
                {isEditing && (
                  <button onClick={handleCancel} className="text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                )}
              </div>

              {!isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {profileItems.map((item) => (
                    <div key={item.label} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-gray-900/40 rounded-lg border border-slate-100 dark:border-gray-800/50">
                      <div className={`w-8 h-8 ${item.bg} rounded flex items-center justify-center shrink-0`}>
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-none mb-1">{item.label}</p>
                        <p className="text-xs font-bold">{item.value}</p>
                      </div>
                    </div>
                  ))}
                  <Button 
                    variant="secondary" 
                    onClick={() => setIsEditing(true)} 
                    className="col-span-full mt-4 flex items-center justify-center gap-2 bg-slate-50 dark:bg-gray-900/50 hover:bg-gray-800 text-slate-700 dark:text-gray-300"
                  >
                    <Edit3 size={14} /> Edit Profile
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Age" type="number" value={formData.age} onChange={(v) => setFormData({...formData, age: Number(v)})} />
                    <Input label="Weight (kg)" type="number" value={formData.weight} onChange={(v) => setFormData({...formData, weight: Number(v)})} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Height (cm)" type="number" value={formData.height} onChange={(v) => setFormData({...formData, height: Number(v)})} />
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Your Goal</label>
                      <select 
                        value={formData.goal}
                        onChange={(e) => setFormData({...formData, goal: e.target.value as any})}
                        className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none"
                      >
                        {goalOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-gray-800 pt-4">
                    <Input label="Intake Goal (kcal)" type="number" value={formData.dailyCalorieIntake} onChange={(v) => setFormData({...formData, dailyCalorieIntake: Number(v)})} />
                    <Input label="Burn Goal (kcal)" type="number" value={formData.dailyCalorieBurn} onChange={(v) => setFormData({...formData, dailyCalorieBurn: Number(v)})} />
                  </div>

                  <div className="flex items-center gap-3 mt-4">
                    <Button type="button" onClick={handleCancel} className="flex-1 bg-gray-100 dark:bg-gray-800">Cancel</Button>
                    <Button type="submit" className="flex-1 bg-emerald-500 text-white font-bold">
                      <Save size={14} className="mr-1" /> Save
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>

          {/* RIGHT SIDE: Stats & Theme & Logout */}
<div className="lg:col-span-5 space-y-4">
  
  {/* THEME TOGGLE: Only visible on mobile/tablet, hidden on desktop (lg and up) */}
  <div className="lg:hidden"> 
    <button 
      onClick={toggleTheme}
      className="flex items-center justify-center gap-3 px-4 py-3 w-full bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-300 rounded-xl shadow-sm active:scale-[0.98] transition-all"
    >
      {theme === 'light' ? (
        <>
          <MoonIcon size={18} className="text-indigo-500" /> 
          <span className="text-sm font-bold">Dark Mode</span>
        </>
      ) : (
        <>
          <SunIcon size={18} className="text-yellow-400" /> 
          <span className="text-sm font-bold">Light Mode</span>
        </>
      )}
    </button>
  </div>

  {/* Stats Card */}
  <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-6 rounded-xl shadow-sm">
    <h3 className="text-xs font-bold mb-5 text-slate-900 dark:text-white">Your Stats</h3>
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl text-center">
        <p className="text-xl font-bold text-emerald-500">{(allFoodLogs || []).length}</p>
        <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Food entries</p>
      </div>
      <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-xl text-center">
        <p className="text-xl font-bold text-blue-500">{(allActivityLogs || []).length}</p>
        <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Activities</p>
      </div>
    </div>
  </Card>

  {/* Logout Button */}
  <button 
    onClick={logout}
    className="w-full py-3 border-2 border-red-500/20 bg-red-500/5 text-red-600 dark:text-red-500 font-bold rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-red-500/10 transition-all"
  >
    <LogOut size={16} /> Logout
  </button>
</div>

        </div>
      </div>
    </div>
  )
}