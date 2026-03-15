import { Outlet } from "react-router-dom"
import { Sidebar } from "../components/Sidebar"
import BottomNav from "../components/BottomNav"


const Layout = () => {
  return (
    <div className="layout-container">
      <Sidebar />

      <div className="overflow-y-scroll flex-1">
        <Outlet />
      </div>
      <BottomNav/>
    </div>
  )
}

export default Layout