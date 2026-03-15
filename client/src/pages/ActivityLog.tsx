import { useState, useEffect } from "react"
import { Plus, Trash2, Activity as ActivityIcon, Timer, ArrowLeft, Save, Loader2Icon } from "lucide-react"
import { useAppContext } from "../context/AppContext"
import { type ActivityEntry } from "../types"
import Card from "../components/ui/Card"
import Input from "../components/ui/Input"
import { quickActivities, getMotivationalMessage } from "../assets/assets"
import { toast } from "react-hot-toast"
import api from "../configs/api" 

const ActivityLog = () => {
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  
  // FIXED: Changed 'calories' to 'calorie' to match your Strapi Dashboard
  const [formData, setFormData] = useState({
    name: '',
    duration: 0,
    calorie: 0 
  })

  const { allActivityLogs, setAllActivityLogs, user } = useAppContext()
  const [todayActivities, setTodayActivities] = useState<ActivityEntry[]>([])

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const filtered = (allActivityLogs || []).filter(a => {
        const activityDate = a?.date || a?.createdAt?.split('T')[0];
        return activityDate === today;
    })
    setTodayActivities(filtered)
  }, [allActivityLogs])

  const handleQuickAdd = (activity: any) => {
    const defaultDuration = 30;
    const burned = Math.round(defaultDuration * (activity.rate || 0));
    
    // FIXED: Using singular 'calorie'
    setFormData({ 
      name: activity.name, 
      duration: defaultDuration, 
      calorie: burned 
    });
    setShowForm(true);
  }

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || formData.duration <= 0) {
      return toast.error('Please enter valid data')
    }

    setLoading(true);
    try {
      const payload = {
        data: {
          ...formData,
          date: new Date().toISOString().split('T')[0],
          users_permissions_user: user?.id
        }
      };

      const response = await api.post('/api/activity-logs', payload)
      
      // Safe extraction for Strapi 5
      const rawData = response.data?.data || response.data || response;

      if (!rawData || typeof rawData !== 'object') {
        throw new Error("Invalid response format");
      }

      const newEntry = {
        id: rawData.id,
        documentId: rawData.documentId,
        ...(rawData.attributes || rawData) 
      };

      setAllActivityLogs((prev: any) => [...(prev || []), newEntry])
      
      // FIXED: Resetting singular 'calorie'
      setFormData({ name: '', duration: 0, calorie: 0 })
      setShowForm(false)
      toast.success("Activity logged!")
    } catch (error: any) {
      console.error("Save Error:", error);
      toast.error(error?.response?.data?.error?.message || "Error saving activity");
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (documentId: string) => {
    try {
      const confirm = window.confirm('Are you sure you want to delete this entry?')
      if (!confirm) return;

      setLoading(true);
      await api.delete(`/api/activity-logs/${documentId}`);
      setAllActivityLogs((prev: any) => (prev || []).filter((a: any) => a.documentId !== documentId))
      toast.success("Deleted")
    } catch (error: any) {
      toast.error("Error deleting activity");
    } finally {
      setLoading(false);
    }
  }

  // FIXED: Calculations now use Number(a?.calorie)
  const totalMinutes = todayActivities.reduce((sum, a) => sum + (Number(a?.duration) || 0), 0)
  const totalBurned = todayActivities.reduce((sum, a) => sum + (Number(a?.calorie) || 0), 0)
  
  const motivation = getMotivationalMessage(0, totalMinutes, user?.dailyCalorieIntake || 2000)

  return (
    <div className="flex-1 min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white p-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Activity Log</h1>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Track your workouts</p>
            <div className="mt-2 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 py-1 px-3 rounded-full w-fit">
              <span className="text-sm">{motivation.emoji}</span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{motivation.text}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest leading-none">Active Today</p>
            <p className="text-2xl font-bold text-blue-500">{totalMinutes} min</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-6">
            {!showForm ? (
              <div className="space-y-6">
                <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-6 rounded-xl shadow-sm">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Quick Add</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {quickActivities.map((activity) => (
                      <button 
                        key={activity.name}
                        onClick={() => handleQuickAdd(activity)}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 dark:bg-[#1f2937]/50 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-xl text-xs transition-all border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300"
                      >
                        <span>{activity.emoji}</span>
                        <span className="font-semibold">{activity.name}</span>
                      </button>
                    ))}
                  </div>
                </Card>
              
                <button 
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-md transition-transform hover:scale-[1.01]"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={18} strokeWidth={3} />
                  <span>Add Custom Activity</span>
                </button>
              </div>
            ) : (
              <Card className="bg-white dark:bg-[#0B1120] border-2 border-blue-500/30 p-6 rounded-xl shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">Log Activity</h3>
                  <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-800 rounded-lg text-slate-400">
                    <ArrowLeft size={20} />
                  </button>
                </div>
                <form onSubmit={handleSaveActivity} className="space-y-5">
                  <Input label="Activity Name" placeholder="e.g. Morning Run" value={formData.name} onChange={(v) => setFormData({...formData, name: v.toString()})} required />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Duration (min)" type="number" value={formData.duration} onChange={(v) => setFormData({...formData, duration: Number(v)})} required />
                    
                    {/* FIXED: Input now binds to formData.calorie */}
                    <Input 
                        label="Calories Burned" 
                        type="number" 
                        value={formData.calorie} 
                        onChange={(v) => setFormData({...formData, calorie: Number(v)})} 
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" className="flex-1 py-3 bg-gray-800 text-white rounded-xl text-xs font-bold" onClick={() => setShowForm(false)}>Cancel</button>
                    <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-3 rounded-xl text-xs shadow-md"><Save size={16} /> Save Activity</button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          <div className="flex-1 space-y-4">
            {todayActivities.length > 0 ? (
              <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                    <ActivityIcon className="text-blue-500 size-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Today's Activities</h4>
                    <p className="text-[10px] text-slate-500">{todayActivities.length} items logged</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {todayActivities.map((activity) => (
                    <div key={activity?.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-900/40 rounded-xl border border-gray-800/50 group transition-all">
                      <div className="flex items-center gap-4">
                        <Timer className="text-blue-500/50 size-4" />
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-gray-200">{activity?.name}</p>
                          <p className="text-[10px] text-gray-500">
                             {activity?.createdAt ? new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm font-bold">{activity?.duration} min</p>
                          
                          {/* FIXED: Rendering singular 'calorie' */}
                          <p className="text-[10px] text-blue-400 font-mono font-bold">
                            {Number(activity?.calorie) || 0} kcal
                          </p>
                        </div>
                        <button onClick={() => handleDelete(activity?.documentId || '')} className="text-gray-600 hover:text-red-500 transition-colors">
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-800 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-gray-500 font-bold block uppercase tracking-tighter">Total Active Time</span>
                    <span className="text-lg font-bold text-blue-400">{totalMinutes} minutes</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500 font-bold block uppercase tracking-tighter">Total Burned</span>
                    <span className="text-lg font-bold text-orange-500">{totalBurned} kcal</span>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-2xl p-10 text-center opacity-60">
                <ActivityIcon className="size-12 text-gray-700 mb-4" />
                <p className="text-gray-500 text-sm italic font-medium">No activities logged for today.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100]">
          <Loader2Icon className="size-10 text-emerald-500 animate-spin"/>
        </div>
      )}
    </div>
  )
}

export default ActivityLog;