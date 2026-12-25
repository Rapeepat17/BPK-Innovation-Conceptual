import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface RouteErrorBoundaryProps {
  resetKey: string;
  children: ReactNode;
}

interface RouteErrorBoundaryState {
  error: Error | null;
}

class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto my-12 max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-xs">
          <p className="text-sm font-bold text-[#142B49]">
            โหลดหน้านี้ไม่สำเร็จชั่วคราว
          </p>
          <p className="mt-1 text-xs text-slate-500">
            อาจเกิดจากการอัปเดตไฟล์ระหว่างรันเซิร์ฟเวอร์ กรุณากดรีเฟรชหน้าเว็บอีกครั้ง
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 cursor-pointer rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D3B60]"
          >
            รีเฟรชหน้าเว็บ
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function ContentLoadingFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-[#142B49]" />
    </div>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F5F6F8] text-[#1B2D40]">
      <Topbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

      <div className="relative flex min-h-0 flex-1">
        <Sidebar
          isOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />
        <main
          ref={mainRef}
          className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
        >
          <RouteErrorBoundary resetKey={pathname}>
            <Suspense key={pathname} fallback={<ContentLoadingFallback />}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
