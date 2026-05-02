import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CreditCard,
  ArrowLeftRight, LogOut, ChevronRight, Shield
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api';
import toast from 'react-hot-toast';

const adminNav = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم' },
  { path: '/admin/users', icon: Users, label: 'المستخدمون' },
  { path: '/admin/accounts', icon: Building2, label: 'الحسابات' },
  { path: '/admin/cards', icon: CreditCard, label: 'البطاقات' },
  { path: '/admin/transactions', icon: ArrowLeftRight, label: 'المعاملات' },
];

export default function AdminLayout() {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    navigate('/login');
    toast.success('تم تسجيل الخروج');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="w-64 flex-shrink-0 bg-navy-900 border-l border-white/5 flex flex-col">
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-gold-500 to-gold-400 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-navy-950" />
            </div>
            <div>
              <h1 className="font-bold text-gold-400">لوحة الإدارة</h1>
              <p className="text-xs text-slate-500">Admin Panel</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/3">
            <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center">
              <span className="text-xs font-bold text-gold-400">{user?.fullName?.[0]}</span>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-200">{user?.fullName}</p>
              <p className="text-xs text-gold-400">مدير النظام</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {adminNav.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}

          <NavLink to="/dashboard" className="sidebar-item text-slate-500">
            <ChevronRight className="w-5 h-5" />
            <span>الواجهة الرئيسية</span>
          </NavLink>
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="sidebar-item w-full text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto bg-navy-950 p-6">
        <Outlet />
      </main>
    </div>
  );
}
