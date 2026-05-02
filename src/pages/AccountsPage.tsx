import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountApi } from '@/api';
import { formatCurrency, formatDate } from '@/utils';
import { Skeleton, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { Building2, Plus, Calendar, TrendingUp, TrendingDown, ArrowLeftRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AccountsPage() {
  const qc = useQueryClient();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showStatement, setShowStatement] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => accountApi.getMe(),
  });

  const { data: stmtData, isLoading: stmtLoading, refetch: fetchStmt } = useQuery({
    queryKey: ['statement', from, to],
    queryFn: () => accountApi.getStatement(from, to),
    enabled: false,
  });

  const createAccount = useMutation({
    mutationFn: () => accountApi.create(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); toast.success('تم إنشاء الحساب بنجاح'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const accounts = data?.data?.data || [];
  const statement = stmtData?.data?.data;

  const handleGetStatement = () => {
    if (!from || !to) { toast.error('حدد تاريخ البداية والنهاية'); return; }
    fetchStmt();
    setShowStatement(true);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="الحسابات المصرفية"
        subtitle="إدارة حساباتك البنكية"
        action={
          accounts.length === 0 && (
            <button onClick={() => createAccount.mutate()} disabled={createAccount.isPending} className="btn-primary flex items-center gap-2">
              {createAccount.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              إنشاء حساب
            </button>
          )
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2].map(i => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-8 h-8" />}
          title="لا توجد حسابات"
          description="أنشئ حسابك المصرفي الأول الآن"
          action={
            <button onClick={() => createAccount.mutate()} disabled={createAccount.isPending} className="btn-primary flex items-center gap-2">
              {createAccount.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              إنشاء حساب
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accounts.map((account: any) => (
            <div key={account._id} className="card-glass p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-gold-500/5 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-slate-400 text-xs mb-1">رقم الحساب</p>
                  <p className="font-mono text-slate-200 font-medium tracking-wide">{account.accountNumber}</p>
                </div>
                <div className="flex gap-2">
                  <StatusBadge status={account.status} />
                  {account.default && <span className="badge-default">افتراضي</span>}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-slate-400 text-xs">الرصيد الحالي</p>
                <p className="text-3xl font-bold text-gold-400 mt-1">{formatCurrency(account.balance, account.currency)}</p>
              </div>
              <div className="flex justify-between mt-4 pt-4 border-t border-white/5 text-xs text-slate-500">
                <span>{account.currency}</span>
                <span>منذ {formatDate(account.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statement */}
      {accounts.length > 0 && (
        <div className="card-glass p-6">
          <h3 className="font-semibold text-slate-200 mb-5 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gold-400" /> كشف الحساب
          </h3>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1">
              <label className="text-xs text-slate-400 mb-1 block">من تاريخ</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="input-field" />
            </div>
            <div className="flex-1">
              <label className="text-xs text-slate-400 mb-1 block">إلى تاريخ</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)} className="input-field" />
            </div>
            <div className="flex items-end">
              <button onClick={handleGetStatement} disabled={stmtLoading} className="btn-primary flex items-center gap-2 h-12 px-6">
                {stmtLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'عرض الكشف'}
              </button>
            </div>
          </div>

          {showStatement && statement && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'إجمالي الإيداعات', value: statement.totalDeposit, icon: TrendingUp, color: 'text-emerald-400' },
                  { label: 'إجمالي السحوبات', value: statement.totalWithdraw, icon: TrendingDown, color: 'text-red-400' },
                  { label: 'إجمالي التحويلات', value: statement.totalTransfer, icon: ArrowLeftRight, color: 'text-blue-400' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-navy-900/60 rounded-xl p-4 text-center">
                    <Icon className={`w-5 h-5 ${color} mx-auto mb-2`} />
                    <p className={`text-lg font-bold ${color}`}>{formatCurrency(value)}</p>
                    <p className="text-xs text-slate-500 mt-1">{label}</p>
                  </div>
                ))}
              </div>

              {statement.transaction?.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 text-right">
                        <th className="pb-3 font-medium">النوع</th>
                        <th className="pb-3 font-medium">المبلغ</th>
                        <th className="pb-3 font-medium">الرصيد بعد</th>
                        <th className="pb-3 font-medium">التاريخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statement.transaction.map((tx: any) => (
                        <tr key={tx._id} className="table-row">
                          <td className="py-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              tx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-400' :
                              tx.type === 'withdrawal' ? 'bg-red-500/10 text-red-400' :
                              'bg-blue-500/10 text-blue-400'
                            }`}>
                              {tx.type === 'deposit' ? 'إيداع' : tx.type === 'withdrawal' ? 'سحب' : 'تحويل'}
                            </span>
                          </td>
                          <td className={`py-3 font-medium ${tx.type === 'deposit' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                          </td>
                          <td className="py-3 text-slate-300">{formatCurrency(tx.balanceAfter)}</td>
                          <td className="py-3 text-slate-500">{formatDate(tx.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
