import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { transactionApi, beneficiaryApi, cardApi } from '@/api';
import { formatCurrency, formatDateTime } from '@/utils';
import { Skeleton, EmptyState, PageHeader, StatusBadge, Pagination, Modal } from '@/components/ui';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const amountSchema = z.object({
  amount: z.number({ coerce: true }).min(50, 'الحد الأدنى 50 جنيه'),
  cardId: z.string().optional().transform(v => v === '' ? undefined : v),
});

const transferSchema = z.object({
  amount: z.number({ coerce: true }).min(50, 'الحد الأدنى 50 جنيه'),
  beneficiaryId: z.string().min(1, 'اختر المستفيد'),
  cardId: z.string().optional().transform(v => v === '' ? undefined : v),
});

type TransactionModal = 'deposit' | 'withdraw' | 'transfer' | null;

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [activeModal, setActiveModal] = useState<TransactionModal>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['transactions', page],
    queryFn: () => transactionApi.getMyTransactions(page, 10),
  });

  const { data: benefData } = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: () => beneficiaryApi.getAll(),
  });

  const { data: cardsData } = useQuery({
    queryKey: ['cards'],
    queryFn: () => cardApi.getAllCards(),
  });

  const amountForm = useForm({ resolver: zodResolver(amountSchema) });
  const transferForm = useForm({ resolver: zodResolver(transferSchema) });

  const closeModal = () => { setActiveModal(null); amountForm.reset(); transferForm.reset(); };

  const buildPayload = (d: any) => {
    const payload: any = { amount: d.amount };
    if (d.cardId) payload.cardId = d.cardId;
    return payload;
  };

  const depositMutation = useMutation({
    mutationFn: (d: any) => transactionApi.deposit(buildPayload(d)),
    onSuccess: () => { refetch(); closeModal(); toast.success('تم الإيداع بنجاح'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const withdrawMutation = useMutation({
    mutationFn: (d: any) => transactionApi.withdraw(buildPayload(d)),
    onSuccess: () => { refetch(); closeModal(); toast.success('تم السحب بنجاح'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const transferMutation = useMutation({
    mutationFn: (d: any) => {
      const payload: any = { amount: d.amount, beneficiaryId: d.beneficiaryId };
      if (d.cardId) payload.cardId = d.cardId;
      return transactionApi.transfer(payload);
    },
    onSuccess: () => { refetch(); closeModal(); toast.success('تم التحويل بنجاح'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const transactions = data?.data?.data || [];
  const beneficiaries = benefData?.data?.data || [];
  const cards = cardsData?.data?.data || [];

  const txConfig = {
    deposit: { label: 'إيداع', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: ArrowDownCircle },
    withdrawal: { label: 'سحب', color: 'text-red-400', bg: 'bg-red-500/10', icon: ArrowUpCircle },
    transfer: { label: 'تحويل', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: ArrowLeftRight },
  };

  const CardSelect = ({ form }: { form: any }) => (
    <div>
      <label className="text-sm text-slate-400 mb-1.5 block">البطاقة (اختياري)</label>
      <select {...form.register('cardId')} className="input-field">
        <option value="">الافتراضية</option>
        {cards.map((c: any) => (
          <option key={c._id} value={c._id}>
            {c.bankName} - *{c.cardNumber.slice(-4)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="المعاملات المالية"
        subtitle="سجل جميع معاملاتك"
        action={
          <div className="flex gap-2">
            <button onClick={() => setActiveModal('deposit')} className="flex items-center gap-1.5 text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl hover:bg-emerald-500/20 transition-colors">
              <ArrowDownCircle className="w-4 h-4" /> إيداع
            </button>
            <button onClick={() => setActiveModal('withdraw')} className="flex items-center gap-1.5 text-sm bg-red-500/10 text-red-400 border border-red-500/20 px-4 py-2 rounded-xl hover:bg-red-500/20 transition-colors">
              <ArrowUpCircle className="w-4 h-4" /> سحب
            </button>
            <button onClick={() => setActiveModal('transfer')} className="flex items-center gap-1.5 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20 px-4 py-2 rounded-xl hover:bg-blue-500/20 transition-colors">
              <ArrowLeftRight className="w-4 h-4" /> تحويل
            </button>
          </div>
        }
      />

      <div className="card-glass overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16" />)}</div>
        ) : transactions.length === 0 ? (
          <EmptyState icon={<ArrowLeftRight className="w-8 h-8" />} title="لا توجد معاملات" description="ابدأ أول معاملة الآن" />
        ) : (
          <>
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
                    const Icon = cfg.icon;
                    return (
                      <tr key={tx._id} className="table-row">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center`}>
                              <Icon className={`w-4 h-4 ${cfg.color}`} />
                            </div>
                            <span className={cfg.color}>{cfg.label}</span>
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
            <div className="px-6 pb-6">
              <Pagination page={page} total={100} limit={10} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {/* Deposit Modal */}
      <Modal open={activeModal === 'deposit'} onClose={closeModal} title="إيداع أموال">
        <form onSubmit={amountForm.handleSubmit((d) => depositMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">المبلغ (جنيه)</label>
            <input {...amountForm.register('amount')} type="number" min="50" placeholder="الحد الأدنى 50" className="input-field" />
            {amountForm.formState.errors.amount && <p className="text-red-400 text-xs mt-1">{String(amountForm.formState.errors.amount.message)}</p>}
          </div>
          <CardSelect form={amountForm} />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary flex-1">إلغاء</button>
            <button type="submit" disabled={depositMutation.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500">
              {depositMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              إيداع
            </button>
          </div>
        </form>
      </Modal>

      {/* Withdraw Modal */}
      <Modal open={activeModal === 'withdraw'} onClose={closeModal} title="سحب أموال">
        <form onSubmit={amountForm.handleSubmit((d) => withdrawMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">المبلغ (جنيه)</label>
            <input {...amountForm.register('amount')} type="number" min="50" placeholder="الحد الأدنى 50" className="input-field" />
            {amountForm.formState.errors.amount && <p className="text-red-400 text-xs mt-1">{String(amountForm.formState.errors.amount.message)}</p>}
          </div>
          <CardSelect form={amountForm} />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary flex-1">إلغاء</button>
            <button type="submit" disabled={withdrawMutation.isPending} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
              {withdrawMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              سحب
            </button>
          </div>
        </form>
      </Modal>

      {/* Transfer Modal */}
      <Modal open={activeModal === 'transfer'} onClose={closeModal} title="تحويل أموال">
        <form onSubmit={transferForm.handleSubmit((d) => transferMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">المستفيد</label>
            <select {...transferForm.register('beneficiaryId')} className="input-field">
              <option value="">اختر المستفيد</option>
              {beneficiaries.map((b: any) => (
                <option key={b._id} value={b._id}>{b.nickName} - {b.bankName}</option>
              ))}
            </select>
            {transferForm.formState.errors.beneficiaryId && <p className="text-red-400 text-xs mt-1">{String(transferForm.formState.errors.beneficiaryId.message)}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">المبلغ (جنيه)</label>
            <input {...transferForm.register('amount')} type="number" min="50" placeholder="الحد الأدنى 50" className="input-field" />
            {transferForm.formState.errors.amount && <p className="text-red-400 text-xs mt-1">{String(transferForm.formState.errors.amount.message)}</p>}
          </div>
          <CardSelect form={transferForm} />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary flex-1">إلغاء</button>
            <button type="submit" disabled={transferMutation.isPending} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
              {transferMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              تحويل
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}