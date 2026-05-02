import { useQuery } from '@tanstack/react-query';
import { transactionApi, accountApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency, formatDateTime } from '@/utils';
import { Skeleton, EmptyState } from '@/components/ui';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight, TrendingUp, CreditCard, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

const COLORS = ['#10b981', '#ef4444', '#3b82f6'];

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: accountData, isLoading: accountLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => accountApi.getMe(),
  });

  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['transaction-summary'],
    queryFn: () => transactionApi.getSummary(),
  });

  const { data: txData, isLoading: txLoading } = useQuery({
    queryKey: ['transactions', 1],
    queryFn: () => transactionApi.getMyTransactions(1, 5),
  });

  const accounts = accountData?.data?.data || [];
  const summary = summaryData?.data?.data || [];
  const transactions = txData?.data?.data || [];

  const totalBalance = accounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0);

  const getSummaryValue = (type: string) =>
    summary.find((s: any) => s._id === type)?.totalAmount || 0;

  const pieData = [
    { name: 'إيداعات', value: getSummaryValue('deposit') },
    { name: 'سحوبات', value: getSummaryValue('withdrawal') },
    { name: 'تحويلات', value: getSummaryValue('transfer') },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">مرحباً، {user?.fullName?.split(' ')[0]} 👋</h1>
        <p className="text-slate-400 mt-1">إليك نظرة عامة على حساباتك</p>
      </div>

      {/* Balance card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-700 to-navy-800 border border-white/10 p-6 shadow-2xl">
        <div className="absolute top-0 left-0 w-64 h-64 bg-gold-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="relative">
          <p className="text-slate-400 text-sm mb-2">إجمالي الرصيد</p>
          {accountLoading ? (
            <Skeleton className="h-10 w-48" />
          ) : (
            <p className="text-4xl font-bold text-gold-400">{formatCurrency(totalBalance)}</p>
          )}
          <p className="text-slate-500 text-sm mt-2">
            {accounts.length} حساب نشط
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'إجمالي الإيداعات', type: 'deposit', icon: ArrowDownCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'إجمالي السحوبات', type: 'withdrawal', icon: ArrowUpCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'إجمالي التحويلات', type: 'transfer', icon: ArrowLeftRight, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map(({ label, type, icon: Icon, color, bg }) => (
          <div key={type} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-slate-400 text-sm">{label}</p>
            {summaryLoading ? (
              <Skeleton className="h-7 w-32 mt-1" />
            ) : (
              <p className={`text-xl font-bold ${color} mt-1`}>
                {formatCurrency(getSummaryValue(type))}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              {summary.find((s: any) => s._id === type)?.count || 0} عملية
            </p>
          </div>
        ))}
      </div>

      {/* Charts + Recent transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Pie chart */}
        {pieData.length > 0 && (
          <div className="card-glass p-6 lg:col-span-2">
            <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-gold-400" /> توزيع المعاملات
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => formatCurrency(v)}
                  contentStyle={{ background: '#0a1931', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontFamily: 'Cairo' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-xs text-slate-400">{d.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent transactions */}
        <div className={`card-glass p-6 ${pieData.length > 0 ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
          <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold-400" /> آخر المعاملات
          </h3>
          {txLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : transactions.length === 0 ? (
            <EmptyState icon={<CreditCard className="w-7 h-7" />} title="لا توجد معاملات" />
          ) : (
            <div className="space-y-3">
              {transactions.map((tx: any) => {
                const isDeposit = tx.type === 'deposit';
                const isWithdraw = tx.type === 'withdrawal';
                return (
                  <div key={tx._id} className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isDeposit ? 'bg-emerald-500/10' : isWithdraw ? 'bg-red-500/10' : 'bg-blue-500/10'
                      }`}>
                        {isDeposit ? <ArrowDownCircle className="w-5 h-5 text-emerald-400" /> :
                         isWithdraw ? <ArrowUpCircle className="w-5 h-5 text-red-400" /> :
                         <ArrowLeftRight className="w-5 h-5 text-blue-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">
                          {isDeposit ? 'إيداع' : isWithdraw ? 'سحب' : 'تحويل'}
                        </p>
                        <p className="text-xs text-slate-500">{formatDateTime(tx.createdAt)}</p>
                      </div>
                    </div>
                    <p className={`font-bold text-sm ${isDeposit ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isDeposit ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
