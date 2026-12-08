import DashboardSidebar from "../dashboard/DashboardSidebar";
import "../../styles/dashboard.css";

export default function DashboardLayout({ children }) {
  return (
    <div className="as-dashboard-layout">
      <DashboardSidebar />

      <main className="as-dashboard-main">
        {children}
      </main>
    </div>
  );
}