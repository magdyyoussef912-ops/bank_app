import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Eye, EyeOff, Building2, User, Mail, Lock } from 'lucide-react';
import { authApi } from '@/api';
import toast from 'react-hot-toast';

const schema = z.object({
  fullName: z.string().min(3, 'الاسم 3 أحرف على الأقل').max(25, 'الاسم 25 حرف كحد أقصى'),
  email: z.string().email('بريد إلكتروني غير صالح'),
  password: z
    .string()
    .min(8, 'كلمة المرور 8 أحرف على الأقل')
    .regex(/[a-zA-Z]/, 'يجب أن تحتوي على حرف')
    .regex(/[^a-zA-Z0-9]/, 'يجب أن تحتوي على رمز خاص'),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await authApi.register(data);
      toast.success('تم إنشاء الحساب بنجاح! سجل دخولك الآن');
      navigate('/login');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'حدث خطأ أثناء التسجيل');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-navy-950" dir="rtl">
      <div className="w-full max-w-md animate-slide-up">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-12 h-12 bg-gradient-to-br from-gold-500 to-gold-400 rounded-2xl flex items-center justify-center shadow-lg shadow-gold-500/25">
            <Building2 className="w-6 h-6 text-navy-950" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gold-400">بنك النخبة</h1>
            <p className="text-xs text-slate-500">Elite Banking Platform</p>
          </div>
        </div>

        <div className="card-glass p-8">
          <h2 className="text-2xl font-bold text-slate-100 mb-2">إنشاء حساب جديد</h2>
          <p className="text-slate-400 mb-8">انضم إلينا واستمتع بخدماتنا المصرفية</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input {...register('fullName')} placeholder="أحمد محمد" className="input-field pr-11" />
              </div>
              {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input {...register('email')} type="email" placeholder="example@email.com" className="input-field pr-11" dir="ltr" />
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
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              <p className="text-xs text-slate-500 mt-1">8 أحرف على الأقل، حرف + رمز خاص</p>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex items-center justify-center gap-2">
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
            </button>
          </form>

          <p className="text-center text-slate-400 mt-6 text-sm">
            لديك حساب بالفعل؟{' '}
            <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium transition-colors">تسجيل الدخول</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
