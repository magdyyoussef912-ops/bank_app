import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { formatCurrency, formatDate } from '@/utils';
import { PageHeader, StatusBadge, ConfirmDialog, Skeleton, Pagination } from '@/components/ui';
import { Lock, Unlock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminAccountsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<{ type: 'block' | 'unblock'; id: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-accounts', page],
    queryFn: () => adminApi.getAccounts(page, 10),
  });

  const accounts = data?.data?.data || [];

  const blockAcc = useMutation({
    mutationFn: (id: string) => adminApi.blockAccount(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-accounts'] }); setConfirm(null); toast.success('تم تجميد الحساب'); },
  });

  const unblockAcc = useMutation({
    mutationFn: (id: string) => adminApi.unblockAccount(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-accounts'] }); setConfirm(null); toast.success('تم تفعيل الحساب'); },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة الحسابات" />

      <div className="card-glass overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-right">
                  <th className="px-6 py-4 font-medium">رقم الحساب</th>
                  <th className="px-6 py-4 font-medium">الرصيد</th>
                  <th className="px-6 py-4 font-medium">العملة</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">تاريخ الإنشاء</th>
                  <th className="px-6 py-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc: any) => (
                  <tr key={acc._id} className="table-row">
                    <td className="px-6 py-4 font-mono text-slate-300">{acc.accountNumber}</td>
                    <td className="px-6 py-4 text-gold-400 font-semibold">{formatCurrency(acc.balance, acc.currency)}</td>
                    <td className="px-6 py-4 text-slate-400">{acc.currency}</td>
                    <td className="px-6 py-4"><StatusBadge status={acc.status} /></td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(acc.createdAt)}</td>
                    <td className="px-6 py-4">
                      {acc.status === 'active' ? (
                        <button onClick={() => setConfirm({ type: 'block', id: acc._id })} className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-colors">
                          <Lock className="w-4 h-4" />
                        </button>
                      ) : (
                        <button onClick={() => setConfirm({ type: 'unblock', id: acc._id })} className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                          <Unlock className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-6 pb-4">
          <Pagination page={page} total={100} limit={10} onPageChange={setPage} />
        </div>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && (confirm.type === 'block' ? blockAcc.mutate(confirm.id) : unblockAcc.mutate(confirm.id))}
        title={confirm?.type === 'block' ? 'تجميد الحساب' : 'تفعيل الحساب'}
        description={confirm?.type === 'block' ? 'سيتم تجميد هذا الحساب.' : 'سيتم إعادة تفعيل هذا الحساب.'}
        loading={blockAcc.isPending || unblockAcc.isPending}
        variant="warning"
      />
    </div>
  );
}
