import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { maskCardNumber, formatDate } from '@/utils';
import { PageHeader, StatusBadge, ConfirmDialog, Skeleton, Pagination } from '@/components/ui';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCardsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [blockId, setBlockId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cards', page],
    queryFn: () => adminApi.getCards(page, 10),
  });

  const cards = data?.data?.data || [];

  const blockCard = useMutation({
    mutationFn: (id: string) => adminApi.blockCard(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-cards'] }); setBlockId(null); toast.success('تم حظر البطاقة'); },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة البطاقات" />

      <div className="card-glass overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-right">
                  <th className="px-6 py-4 font-medium">رقم البطاقة</th>
                  <th className="px-6 py-4 font-medium">البنك</th>
                  <th className="px-6 py-4 font-medium">النوع</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">تاريخ الإضافة</th>
                  <th className="px-6 py-4 font-medium">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((card: any) => (
                  <tr key={card._id} className="table-row">
                    <td className="px-6 py-4 font-mono text-slate-300">{maskCardNumber(card.cardNumber)}</td>
                    <td className="px-6 py-4 text-slate-400">{card.bankName}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold ${card.cardType === 'visa' ? 'text-blue-400' : 'text-orange-400'}`}>
                        {card.cardType.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={card.status} /></td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(card.createdAt)}</td>
                    <td className="px-6 py-4">
                      {card.status === 'active' && (
                        <button onClick={() => setBlockId(card._id)} className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-colors">
                          <Lock className="w-4 h-4" />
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
        open={!!blockId}
        onClose={() => setBlockId(null)}
        onConfirm={() => blockId && blockCard.mutate(blockId)}
        title="حظر البطاقة"
        description="سيتم حظر هذه البطاقة من الاستخدام."
        loading={blockCard.isPending}
        variant="warning"
      />
    </div>
  );
}
