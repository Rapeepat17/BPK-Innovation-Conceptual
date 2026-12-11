import { Outlet } from "react-router-dom";
import PublicFooter from "../public/PublicFooter";
import PublicNavbar from "../public/PublicNavbar";

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <PublicFooter />
    </div>
  );
}
