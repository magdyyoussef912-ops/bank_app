import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, User, Lock, Trash2, LogOut } from 'lucide-react';
import { userApi, authApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/utils';
import { ConfirmDialog, PageHeader, StatusBadge } from '@/components/ui';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const nameSchema = z.object({
  fullName: z.string().min(3).max(25),
});

const passwordSchema = z.object({
  password: z.string().min(8),
  nPassword: z.string().min(8).regex(/[a-zA-Z]/).regex(/[^a-zA-Z0-9]/),
  cPassword: z.string(),
}).refine(d => d.nPassword === d.cPassword, { message: 'كلمات المرور غير متطابقة', path: ['cPassword'] });



export default function ProfilePage() {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

  const nameForm = useForm({ resolver: zodResolver(nameSchema), defaultValues: { fullName: user?.fullName || '' } });
  const passForm = useForm({ resolver: zodResolver(passwordSchema) });

  const updateName = useMutation({
    mutationFn: (data: { fullName: string }) => userApi.updateInfo(data),
    onSuccess: (res) => {
      setUser(res.data.data);
      toast.success('تم تحديث الاسم');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const updatePassword = useMutation({
    mutationFn: (data: any) => userApi.updatePassword(data),
    onSuccess: () => { toast.success('تم تغيير كلمة المرور'); passForm.reset(); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const deleteAccount = useMutation({
    mutationFn: () => userApi.deleteMe(),
    onSuccess: () => { logout(); navigate('/login'); toast.success('تم حذف الحساب'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'تأكد من أن رصيد حساباتك صفر'),
  });

  const logoutAll = async () => {
    try { await authApi.logout(true); } catch {}
    logout(); navigate('/login'); toast.success('تم تسجيل الخروج من كل الأجهزة');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title="الملف الشخصي" subtitle="إدارة معلوماتك الشخصية" />

      {/* Profile info card */}
      <div className="card-glass p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500/20 to-emerald-500/20 border border-gold-500/20 flex items-center justify-center">
            <span className="text-2xl font-bold text-gold-400">{user?.fullName?.[0]}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">{user?.fullName}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={user?.status || 'Active'} />
              <span className="text-xs text-slate-500">منذ {user?.createdAt ? formatDate(user.createdAt) : '-'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Update name */}
      <div className="card-glass p-6">
        <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-gold-400" /> تحديث الاسم
        </h3>
        <form onSubmit={nameForm.handleSubmit((d) => updateName.mutate(d))} className="space-y-4">
          <input
            {...nameForm.register('fullName')}
            placeholder="الاسم الكامل"
            className="input-field"
          />
          {nameForm.formState.errors.fullName && (
            <p className="text-red-400 text-xs">{nameForm.formState.errors.fullName.message}</p>
          )}
          <button type="submit" disabled={updateName.isPending} className="btn-primary flex items-center gap-2">
            {updateName.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            حفظ التغييرات
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="card-glass p-6">
        <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-gold-400" /> تغيير كلمة المرور
        </h3>
        <form onSubmit={passForm.handleSubmit((d) => updatePassword.mutate(d))} className="space-y-4">
          {[
            { name: 'password', label: 'كلمة المرور الحالية' },
            { name: 'nPassword', label: 'كلمة المرور الجديدة' },
            { name: 'cPassword', label: 'تأكيد كلمة المرور الجديدة' },
          ].map(({ name, label }) => (
            <div key={name}>
              <label className="block text-sm text-slate-400 mb-1.5">{label}</label>
              <input
                {...passForm.register(name as any)}
                type="password"
                placeholder="••••••••"
                className="input-field"
              />
              {passForm.formState.errors[name as keyof typeof passForm.formState.errors] && (
                <p className="text-red-400 text-xs mt-1">
                  {(passForm.formState.errors[name as keyof typeof passForm.formState.errors] as any)?.message}
                </p>
              )}
            </div>
          ))}
          <button 
            type="submit" 
            disabled={updatePassword.isPending}  
            className="btn-primary flex items-center gap-2"
          >
            {updatePassword.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            تغيير كلمة المرور
          </button>
        </form>
      </div>

      {/* Danger zone */}
      <div className="card-glass p-6 border border-red-500/10">
        <h3 className="font-semibold text-red-400 mb-4">منطقة الخطر</h3>
        <div className="space-y-3">
          <button onClick={() => setConfirmLogoutAll(true)} className="btn-secondary w-full flex items-center justify-center gap-2">
            <LogOut className="w-4 h-4" /> تسجيل الخروج من كل الأجهزة
          </button>
          <button onClick={() => setConfirmDelete(true)} className="btn-danger w-full flex items-center justify-center gap-2">
            <Trash2 className="w-4 h-4" /> حذف الحساب نهائياً
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteAccount.mutate()}
        title="حذف الحساب"
        description="هل أنت متأكد؟ سيتم حذف حسابك نهائياً. تأكد من أن رصيد جميع حساباتك صفر."
        loading={deleteAccount.isPending}
      />

      <ConfirmDialog
        open={confirmLogoutAll}
        onClose={() => setConfirmLogoutAll(false)}
        onConfirm={logoutAll}
        title="تسجيل الخروج من كل الأجهزة"
        description="سيتم تسجيل خروجك من جميع الأجهزة المتصلة."
        variant="warning"
      />
    </div>
  );
}
