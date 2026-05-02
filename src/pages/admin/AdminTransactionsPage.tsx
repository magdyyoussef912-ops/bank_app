import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { formatCurrency, formatDateTime } from '@/utils';
import { PageHeader, StatusBadge, Skeleton, Pagination } from '@/components/ui';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight } from 'lucide-react';

export default function AdminTransactionsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-transactions', page],
    queryFn: () => adminApi.getTransactions(page, 10),
  });

  const transactions = data?.data?.data || [];

  const txConfig = {
    deposit: { label: 'إيداع', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: ArrowDownCircle },
    withdrawal: { label: 'سحب', color: 'text-red-400', bg: 'bg-red-500/10', icon: ArrowUpCircle },
    transfer: { label: 'تحويل', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: ArrowLeftRight },
  };

  return (
    <div className="space-y-6">
      <PageHeader title="جميع المعاملات" />

      <div className="card-glass overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-right">
                  <th className="px-6 py-4 font-medium">النوع</th>
                  <th className="px-6 py-4 font-medium">المبلغ</th>
                  <th className="px-6 py-4 font-medium">الرصيد قبل</th>
                  <th className="px-6 py-4 font-medium">الرصيد بعد</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx: any) => {
                  const cfg = txConfig[tx.type as keyof typeof txConfig];
                  const Icon = cfg?.icon || ArrowLeftRight;
                  return (
                    <tr key={tx._id} className="table-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg ${cfg?.bg} flex items-center justify-center`}>
                            <Icon className={`w-4 h-4 ${cfg?.color}`} />
                          </div>
                          <span className={cfg?.color}>{cfg?.label}</span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 font-bold ${tx.type === 'deposit' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      <td className="px-6 py-4 text-slate-400">{formatCurrency(tx.balanceBefore)}</td>
                      <td className="px-6 py-4 text-slate-200">{formatCurrency(tx.balanceAfter)}</td>
                      <td className="px-6 py-4"><StatusBadge status={tx.status} /></td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{formatDateTime(tx.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-6 pb-4">
          <Pagination page={page} total={100} limit={10} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
