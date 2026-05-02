import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Eye, EyeOff, Building2, Lock, Mail } from 'lucide-react';
import { authApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('بريد إلكتروني غير صالح'),
  password: z.string().min(8, 'كلمة المرور 8 أحرف على الأقل'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { setAccessToken } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authApi.login(data);
      const { access_token, refresh_token } = res.data.data;
      setAccessToken(access_token);
      localStorage.setItem('refresh_token', refresh_token);
      toast.success('مرحباً بك!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'بيانات خاطئة');
    }
  };

  return (
    <div className="min-h-screen flex" dir="rtl">
      {/* Left: Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-navy-950">
        <div className="w-full max-w-md animate-slide-up">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-gradient-to-br from-gold-500 to-gold-400 rounded-2xl flex items-center justify-center shadow-lg shadow-gold-500/25">
              <Building2 className="w-6 h-6 text-navy-950" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gold-400" style={{ fontFamily: 'Cairo' }}>بنك النخبة</h1>
              <p className="text-xs text-slate-500">Elite Banking Platform</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-100 mb-2">تسجيل الدخول</h2>
          <p className="text-slate-400 mb-8">أهلاً بك، سجّل دخولك للمتابعة</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="example@email.com"
                  className="input-field pr-11"
                  dir="ltr"
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field pr-11 pl-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'جاري التسجيل...' : 'تسجيل الدخول'}
            </button>
          </form>

          <p className="text-center text-slate-400 mt-6 text-sm">
            ليس لديك حساب؟{' '}
            <Link to="/register" className="text-gold-400 hover:text-gold-300 font-medium transition-colors">
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Visual */}
      <div className="hidden lg:flex flex-1 relative bg-navy-900 items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 p-12 text-center">
          {/* Fake card */}
          <div className="credit-card w-80 h-48 rounded-2xl p-6 mx-auto mb-8 shadow-2xl shadow-black/50 border border-white/10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs text-slate-400">بنك النخبة</p>
                <p className="text-gold-400 font-bold">Elite Bank</p>
              </div>
              <div className="w-10 h-7 bg-gradient-to-r from-gold-500 to-gold-400 rounded opacity-80" />
            </div>
            <p className="font-mono text-lg text-slate-300 tracking-widest mb-4">**** **** **** 4521</p>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs text-slate-500">حامل البطاقة</p>
                <p className="text-sm text-slate-200">أحمد محمد</p>
              </div>
              <p className="text-sm text-slate-400 font-mono">12/28</p>
            </div>
          </div>
          <h3 className="text-2xl font-bold text-slate-200 mb-3">خدمات مصرفية متطورة</h3>
          <p className="text-slate-400 max-w-xs mx-auto">أدر حساباتك وبطاقاتك ومعاملاتك بكل سهولة وأمان</p>
        </div>
      </div>
    </div>
  );
}
