import { useState, useEffect, useRef } from "react"
import { Plus, Trash2, ArrowLeft, Save, Loader2Icon, Sparkles } from "lucide-react"
import { useAppContext } from "../context/AppContext"
import { type FoodEntry } from "../types"
import Card from "../components/ui/Card"
import Input from "../components/ui/Input"
import { mealColors, mealIcons, mealTypeOptions, quickActivitiesFoodLog } from "../assets/assets"
import { toast } from "react-hot-toast"
import api from "../configs/api" 

const FoodLog = () => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    calories: 0,
    mealType: ''
  })

  const { allFoodLogs, setAllFoodLogs, user } = useAppContext() 
  const [todayLogs, setTodayLogs] = useState<FoodEntry[]>([])

  const mealTypes: ('breakfast' | 'lunch' | 'dinner' | 'snack')[] = ['breakfast', 'lunch', 'dinner', 'snack']
  
  // 1. Grouping logic with extra safety and normalization
  const groupEntries = todayLogs.reduce((groups, entry) => {
    const type = entry.mealType?.toLowerCase() as keyof typeof groups
    if (type && groups[type]) {
      groups[type].push(entry);
    }
    return groups
  }, { breakfast: [], lunch: [], dinner: [], snack: [] } as Record<'breakfast' | 'lunch' | 'dinner' | 'snack', FoodEntry[]>)

  // 2. SMART FILTER: Handles Strapi ISO dates and local YYYY-MM-DD
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    const filtered = allFoodLogs.filter(f => {
      const entryDate = f.date || (f.createdAt ? f.createdAt.split('T')[0] : null);
      return entryDate === today;
    });
    
    console.log("Syncing Logs... Found for today:", filtered.length);
    setTodayLogs(filtered);
  }, [allFoodLogs]);

  // 3. AI IMAGE ANALYSIS LOGIC
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const dataForm = new FormData();
    dataForm.append('image', file);

    try {
      const { data: analysisResponse } = await api.post('/api/image-analysis', dataForm);
      const result = analysisResponse.result;

      const hour = new Date().getHours();
      let mealType = 'snack'; 
      if (hour >= 0 && hour < 12) mealType = 'breakfast';
      else if (hour >= 12 && hour < 16) mealType = 'lunch';
      else if (hour >= 16 && hour < 18) mealType = 'snack';
      else if (hour >= 18 && hour < 24) mealType = 'dinner';

      const todayDate = new Date().toISOString().split('T')[0];
      const payload = {
        data: {
          name: result.name,
          calorie: Number(result.calories),
          mealType: mealType,
          date: todayDate,
          users_permissions_user: user?.id
        }
      };

      const { data: response } = await api.post('/api/food-logs', payload);
      
      const newEntry: FoodEntry = {
        ...response.data,
        calorie: response.data?.calorie || Number(result.calories),
        date: response.data?.date || todayDate
      };

      setAllFoodLogs((prev: FoodEntry[]) => [...prev, newEntry]);
      toast.success("AI Analysis Saved!");
      if (inputRef.current) inputRef.current.value = '';

    } catch (error: any) {
      toast.error("AI Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  // 4. MANUAL SAVE LOGIC
  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.mealType || formData.calories <= 0) {
      return toast.error('Please enter valid data');
    }

    setLoading(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const foodData = {
        name: formData.name,
        calorie: Number(formData.calories),
        mealType: formData.mealType.toLowerCase(),
        date: todayDate,
        users_permissions_user: user?.id
      };

      const { data: response } = await api.post('/api/food-logs', { data: foodData });

      // Constructing the new entry to match our state filter perfectly
      const newEntry: FoodEntry = {
        ...response.data,
        id: response.data?.id,
        documentId: response.data?.documentId,
        calorie: response.data?.calorie || Number(formData.calories),
        mealType: response.data?.mealType || formData.mealType.toLowerCase(),
        date: response.data?.date || todayDate 
      };

      setAllFoodLogs((prev: FoodEntry[]) => [...prev, newEntry]);
      setShowForm(false);
      setFormData({ name: '', calories: 0, mealType: '' });
      toast.success("Food added successfully!");
    } catch (error: any) {
      toast.error(error?.response?.data?.error?.message || "Error adding entry");
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!documentId) return;
    try {
      if (!window.confirm("Delete this entry?")) return;
      setLoading(true);
      await api.delete(`/api/food-logs/${documentId}`);
      setAllFoodLogs((prev: FoodEntry[]) => prev.filter(f => f.documentId !== documentId));
      toast.success("Entry deleted");
    } catch (error) {
      toast.error("Error deleting entry");
    } finally {
      setLoading(false);
    }
  }

  const totalCalories = todayLogs.reduce((sum, item) => sum + (Number(item.calorie) || 0), 0);

  return (
    <div className="flex-1 min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white p-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Food Log</h1>
            <p className="text-slate-500 text-xs font-bold font-bold uppercase tracking-wide">Track your daily intake</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Today's Total</p>
            <p className="text-2xl font-bold text-[#10b981]">{totalCalories} kcal</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className={`flex-1 space-y-6 ${todayLogs.length === 0 ? 'max-w-2xl' : ''}`}>
            {!showForm ? (
              <div className="space-y-6">
                <Card className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-6 rounded-xl shadow-sm">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Quick Add</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {quickActivitiesFoodLog.map((activity) => (
                      <button 
                        key={activity.name}
                        onClick={() => {
                            setFormData({ name: activity.name, calories: 0, mealType: '' });
                            setShowForm(true);
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 dark:bg-[#1f2937]/50 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-xl text-xs transition-all border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300"
                      >
                        <span className="text-base">{activity.emoji}</span>
                        <span className="font-semibold capitalize">{activity.name}</span>
                      </button>
                    ))}
                  </div>
                </Card>
              
                <div className="grid grid-cols-1 gap-3">
                  <button 
                    className="flex items-center justify-center gap-2 bg-[#10b981] hover:bg-[#0da372] text-white dark:text-black font-bold py-3.5 rounded-xl transition-all text-sm shadow-md"
                    onClick={() => setShowForm(true)}
                  >
                    <Plus size={18} strokeWidth={3} />
                    <span>Add Food Entry</span>
                  </button>
                  <button 
                    className="flex items-center justify-center gap-2 bg-[#10b981] hover:bg-[#0da372] text-white dark:text-black font-bold py-3.5 rounded-xl transition-all text-sm shadow-md"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Sparkles size={18} />
                    <span>AI Food Snap</span>
                  </button>
                  <input onChange={handleImageChange} ref={inputRef} type="file" accept="image/*" className="hidden" />
                </div>
              </div>
            ) : (
              <Card className="bg-white dark:bg-[#0B1120] border-2 border-emerald-500/30 p-6 rounded-xl shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">New Food Entry</h3>
                  <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-800 rounded-lg text-slate-400">
                    <ArrowLeft size={20} />
                  </button>
                </div>
                <form onSubmit={handleSaveEntry} className="space-y-5">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Meal Type</label>
                    <select 
                      value={formData.mealType}
                      onChange={(e) => setFormData({...formData, mealType: e.target.value})}
                      className="w-full bg-[#1f2937] border border-gray-700 rounded-xl p-3 text-sm text-white focus:ring-2 focus:ring-[#10b981] outline-none cursor-pointer"
                      required
                    >
                      <option value="" disabled>Select meal type</option>
                      {mealTypeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                  <Input label="Food Name" placeholder="e.g. Avocado Toast" value={formData.name} onChange={(v) => setFormData({...formData, name: v.toString()})} required />
                  <Input label="Calories (kcal)" type="number" placeholder="0" value={formData.calories} onChange={(v) => setFormData({...formData, calories: Number(v)})} required min={1} />
                  
                  <div className="flex gap-3 pt-2">
                    <button type="button" className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-bold text-xs" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-[#10b981] text-black font-bold py-3 rounded-xl transition-all text-xs">
                      <Save size={16} /> Save Entry
                    </button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          <div className="flex-1 space-y-4">
            {todayLogs.length > 0 ? (
                mealTypes.map((mealType) => {
                const items = groupEntries[mealType]
                if (items.length === 0) return null;
                const MealIcon = mealIcons[mealType] 
                const mealTotal = items.reduce((sum, i) => sum + (Number(i.calorie) || 0), 0)
                
                return (
                    <Card key={mealType} className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-gray-800 p-4 rounded-xl shadow-sm animate-in fade-in slide-in-from-right-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center border border-gray-800 ${mealColors[mealType]}`}>
                            <MealIcon className='size-5'/>
                        </div>
                        <div>
                            <h4 className="font-bold text-sm capitalize">{mealType}</h4>
                            <p className="text-[10px] text-gray-500 font-bold">{items.length} items logged</p>
                        </div>
                        </div>
                        <p className="font-bold text-sm text-gray-200">{mealTotal} kcal</p>
                    </div>
                    <div className="mt-3 space-y-1.5">
                        {items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-2.5 bg-gray-900/40 rounded-lg border border-gray-800/50 group transition-all">
                            <span className="text-xs text-gray-300 font-bold">{item.name}</span>
                            <div className="flex items-center gap-3">
                            <span className="text-[10px] text-gray-500 font-mono font-bold">{item.calorie} kcal</span>
                            <button onClick={() => handleDelete(item?.documentId || '')} className="text-gray-600 hover:text-red-500 transition-colors">
                                <Trash2 size={12}/>
                            </button>
                            </div>
                        </div>
                        ))}
                    </div>
                    </Card>
                )
                })
            ) : (
                <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-2xl text-gray-600 opacity-50">
                    <p className="text-sm italic">No entries for today yet.</p>
                </div>
            )}
          </div>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100]">
          <Loader2Icon className="size-10 text-[#10b981] animate-spin"/>
        </div>
      )}
    </div>
  )
}

export default FoodLog;