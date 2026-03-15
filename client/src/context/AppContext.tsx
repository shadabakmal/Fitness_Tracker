import { createContext, useContext, useEffect, useState } from "react"
import { initialState, type ActivityEntry, type Credentials, type FoodEntry, type User, type UserData } from "../types"
import { useNavigate } from "react-router-dom"
import api from "../configs/api"
import { toast } from "react-hot-toast"

const AppContext = createContext(initialState)

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate()

  const [user, setUser] = useState<User | null>(null)
  const [isUserFetched, setIsUserFetched] = useState(false)
  const [onboardingCompleted, setOnboardingCompleted] = useState(false)

  const [allFoodLogs, setAllFoodLogs] = useState<FoodEntry[]>([])
  const [allActivityLogs, setAllActivityLogs] = useState<ActivityEntry[]>([])

  // Helper: Checks if mandatory profile fields are filled
  const checkOnboarding = (userData: any) => {
    return !!(userData?.age && userData?.weight && userData?.goal)
  }

  // Helper: Maps API response to internal User type
  const normalizeUser = (raw: any, token: string): User => {
    return {
      id: raw?.id ?? "",
      email: raw?.email ?? "",
      username: raw?.username ?? "",
      token,
      documentId: raw?.documentId,
      age: raw?.age,
      weight: raw?.weight,
      height: raw?.height,
      goal: raw?.goal,
      dailyCalorieIntake: raw?.dailyCalorieIntake,
      dailyCalorieBurn: raw?.dailyCalorieBurn,
      createdAt: raw?.createdAt,
    }
  }

  // Persistence: Syncs state with LocalStorage
  const saveUserLocally = (userData: any, token: string) => {
    const normalized = normalizeUser(userData, token)
    const completed = checkOnboarding(normalized)

    setUser(normalized)
    setOnboardingCompleted(completed)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(normalized))
  }

  const fetchFoodLogs = async (token: string) => {
    try {
      const { data } = await api.get('/api/food-logs', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const logs = Array.isArray(data) ? data : (data?.data || []);
      setAllFoodLogs(logs);
    } catch (error: any) {
      setAllFoodLogs([]);
      console.error("Food logs fetch failed:", error);
    }
  }

  const fetchActivityLogs = async (token: string) => {
    try {
      const { data } = await api.get('/api/activity-logs', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const logs = Array.isArray(data) ? data : (data?.data || []);
      setAllActivityLogs(logs);
    } catch (error: any) {
      setAllActivityLogs([]);
      console.error("Activity logs fetch failed:", error);
    }
  }

  const fetchUser = async (token: string) => {
    try {
      const { data } = await api.get('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (data) {
        saveUserLocally(data, token)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
    } catch (error: any) {
      logout()
    }
  }

  const updateUser = async (updates: Partial<UserData>) => {
    if (!user) return
    try {
      const { data } = await api.put(`/api/users/${user.id}`, updates)
      saveUserLocally(data, user.token)
      toast.success("Profile saved!")
      return data
    } catch (error: any) {
      const message = error?.response?.data?.error?.message || "Update failed"
      toast.error(message)
      throw error
    }
  }

  const signup = async (credentials: Credentials) => {
    try {
      const { data } = await api.post('/api/auth/local/register', credentials)
      saveUserLocally(data.user, data.jwt)
      api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`
      fetchFoodLogs(data.jwt)
      fetchActivityLogs(data.jwt)
      return data
    } catch (error: any) {
      throw error 
    }
  }

  const login = async (credentials: Credentials) => {
    try {
      const { data } = await api.post('/api/auth/local', {
        identifier: credentials.email,
        password: credentials.password
      });
      
      saveUserLocally(data.user, data.jwt);
      api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`;
      
      fetchFoodLogs(data.jwt);
      fetchActivityLogs(data.jwt);
      
      return data;
    } catch (error: any) {
      throw error; 
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setOnboardingCompleted(false)
    api.defaults.headers.common['Authorization'] = '';
    navigate('/login')
  }
 useEffect(() => {
    const initializeAuth = async () => {
        const storedToken = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')

        if (storedToken && storedUser) {
            try {
                // 1. First, set the Global Header so Axios knows to use this token
                api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`
                
                const parsedUser = JSON.parse(storedUser)
                setUser(parsedUser)
                setOnboardingCompleted(checkOnboarding(parsedUser))
                
                // 2. NOW fetch the logs (they will now include the header)
                await Promise.all([
                    fetchFoodLogs(storedToken),
                    fetchActivityLogs(storedToken)
                ])
            } catch (error) {
                console.error("Auth initialization failed", error)
                logout()
            }
        }
        setIsUserFetched(true)
    }
    initializeAuth()
}, [])  

  return (
    <AppContext.Provider value={{
      user, setUser, isUserFetched, signup, login, updateUser, fetchUser,
      logout, onboardingCompleted, setOnboardingCompleted,
      allFoodLogs, allActivityLogs, setAllFoodLogs, setAllActivityLogs
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
}