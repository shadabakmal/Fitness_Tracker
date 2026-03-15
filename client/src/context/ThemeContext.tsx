import { createContext, useContext, useEffect, useState } from "react"

type Theme = "light" | "dark"

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") return "dark"
  const stored = localStorage.getItem("theme") as Theme
  // Default to dark to match your Figma screenshots
  return stored || "dark"
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme())

 useEffect(() => {
  const root = window.document.documentElement;

  // 1. Remove existing classes to avoid "dark light" double classes
  root.classList.remove("light", "dark");
  
  // 2. Add the current theme class
  root.classList.add(theme);
  
  // 3. Persist to local storage
  localStorage.setItem("theme", theme);
  console.log("Button clicked! Current DOM class is now:", root.className);
}, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"))
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within a ThemeProvider")
  return context
}