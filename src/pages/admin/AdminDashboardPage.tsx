import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { formatCurrency } from '@/utils';
import { Skeleton, PageHeader } from '@/components/ui';
import { Users, Building2, CreditCard, ArrowLeftRight, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard(),
  });

  const stats = data?.data?.data || {};

  const cards = [
    { label: 'إجمالي المستخدمين', value: stats.totalUsers || 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', format: 'number' },
    { label: 'إجمالي الحسابات', value: stats.totalAccounts || 0, icon: Building2, color: 'text-gold-400', bg: 'bg-gold-500/10', format: 'number' },
    { label: 'إجمالي البطاقات', value: stats.totalCards || 0, icon: CreditCard, color: 'text-purple-400', bg: 'bg-purple-500/10', format: 'number' },
    { label: 'إجمالي المعاملات', value: stats.totalTransactions || 0, icon: ArrowLeftRight, color: 'text-emerald-400', bg: 'bg-emerald-500/10', format: 'number' },
    { label: 'إجمالي الحجم المالي', value: stats.totalVolume || 0, icon: TrendingUp, color: 'text-gold-400', bg: 'bg-gold-500/10', format: 'currency' },
  ];

  const chartData = [
    { name: 'المستخدمون', value: stats.totalUsers || 0 },
    { name: 'الحسابات', value: stats.totalAccounts || 0 },
    { name: 'البطاقات', value: stats.totalCards || 0 },
    { name: 'المعاملات', value: stats.totalTransactions || 0 },
  ];

  const COLORS = ['#3b82f6', '#d4a017', '#a855f7', '#10b981'];

  return (
    <div className="space-y-8">
      <PageHeader title="لوحة تحكم المدير" subtitle="نظرة عامة على النظام" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map(({ label, value, icon: Icon, color, bg, format }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className={`text-2xl font-bold ${color}`}>
                {format === 'currency' ? formatCurrency(value) : value.toLocaleString('ar-EG')}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="card-glass p-6">
        <h3 className="font-semibold text-slate-200 mb-6">إحصائيات النظام</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} barSize={40}>
            <XAxis dataKey="name" tick={{ fill: '#64748b', fontFamily: 'Cairo', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#0a1931', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontFamily: 'Cairo' }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
