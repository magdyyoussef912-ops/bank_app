import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, Building2, CreditCard,
  ArrowLeftRight, Users2, LogOut, ChevronLeft, Shield
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم' },
  { path: '/accounts', icon: Building2, label: 'الحسابات' },
  { path: '/cards', icon: CreditCard, label: 'البطاقات' },
  { path: '/transactions', icon: ArrowLeftRight, label: 'المعاملات' },
  { path: '/beneficiaries', icon: Users2, label: 'المستفيدون' },
  { path: '/profile', icon: User, label: 'الملف الشخصي' },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {}
    logout();
    navigate('/login');
    toast.success('تم تسجيل الخروج بنجاح');
  };

  return (
    <div className="flex flex-col h-full bg-navy-900 border-l border-white/5">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-gold-500 to-gold-400 rounded-xl flex items-center justify-center shadow-lg shadow-gold-500/20">
            <Building2 className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-gold-400">النخبة</h1>
            <p className="text-xs text-slate-500">Elite Bank</p>
          </div>
          {onClose && (
            <button onClick={onClose} className="mr-auto p-1 rounded-lg hover:bg-white/5 text-slate-400">
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-500/20 to-emerald-500/20 border border-gold-500/20 flex items-center justify-center">
            <span className="text-sm font-bold text-gold-400">{user?.fullName?.[0] || 'U'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.fullName || 'المستخدم'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          {user?.role === 'admin' && (
            <span className="text-xs bg-gold-500/10 text-gold-400 px-2 py-0.5 rounded-full border border-gold-500/20">
              مدير
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin/dashboard"
            onClick={onClose}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <Shield className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">لوحة الإدارة</span>
          </NavLink>
        )}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
}
