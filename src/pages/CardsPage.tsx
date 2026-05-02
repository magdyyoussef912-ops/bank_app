import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cardApi } from '@/api';
import { maskCardNumber } from '@/utils';
import { Skeleton, EmptyState, PageHeader, ConfirmDialog, Modal, StatusBadge } from '@/components/ui';
import { CreditCard, Plus, Star, Trash2, Loader2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

const cardSchema = z.object({
  bankName: z.string().min(2, 'اسم البنك مطلوب'),
  cardType: z.enum(['visa', 'mastercard']),
  cardNumber: z.string().length(16, '16 رقم').optional().or(z.literal('')),
  password: z.string().min(4, 'الرقم السري 4 أرقام على الأقل'),
});

export default function CardsPage() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['cards'],
    queryFn: () => cardApi.getAllCards(),
  });

  const addCard = useMutation({
    mutationFn: (data: any) => cardApi.addCard({ ...data, cardNumber: data.cardNumber || undefined }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cards'] }); setShowAdd(false); toast.success('تمت إضافة البطاقة'); form.reset(); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const setDefault = useMutation({
    mutationFn: (id: string) => cardApi.setDefault(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cards'] }); toast.success('تم تعيين البطاقة الافتراضية'); },
  });

  const deleteCard = useMutation({
    mutationFn: (id: string) => cardApi.deleteCard(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cards'] }); setDeleteId(null); toast.success('تم حذف البطاقة'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const form = useForm({ resolver: zodResolver(cardSchema), defaultValues: { bankName: '', cardType: 'visa' as const, cardNumber: '', password: '' } });
  const cards = data?.data?.data || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="بطاقاتي"
        subtitle="إدارة بطاقاتك الائتمانية"
        action={
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> إضافة بطاقة
          </button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : cards.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="w-8 h-8" />}
          title="لا توجد بطاقات"
          description="أضف بطاقتك الأولى للبدء في المعاملات"
          action={<button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> إضافة بطاقة</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card: any) => (
            <div key={card._id} className="credit-card rounded-2xl p-5 border border-white/10 shadow-xl relative">
              {/* Card header */}
              <div className="flex justify-between items-start mb-5 relative z-10">
                <div>
                  <p className="text-xs text-slate-400">{card.bankName}</p>
                  <div className="flex gap-2 mt-1">
                    <StatusBadge status={card.status} />
                    {card.default && <span className="badge-default">افتراضي</span>}
                  </div>
                </div>
                <div className={`text-right font-bold text-sm ${card.cardType === 'visa' ? 'text-blue-300' : 'text-orange-300'}`}>
                  {card.cardType === 'visa' ? 'VISA' : 'MASTERCARD'}
                </div>
              </div>

              {/* Card number */}
              <p className="font-mono text-lg text-slate-200 tracking-widest mb-4 relative z-10">
                {maskCardNumber(card.cardNumber)}
              </p>

              {/* Actions */}
              <div className="flex justify-between items-center relative z-10">
                <div className="flex gap-2">
                  {!card.default && (
                    <button
                      onClick={() => setDefault.mutate(card._id)}
                      disabled={setDefault.isPending}
                      className="flex items-center gap-1 text-xs bg-gold-500/10 text-gold-400 border border-gold-500/20 px-3 py-1.5 rounded-lg hover:bg-gold-500/20 transition-colors"
                    >
                      <Star className="w-3 h-3" /> تعيين افتراضي
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setDeleteId(card._id)}
                  className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Card Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="إضافة بطاقة جديدة">
        <form onSubmit={form.handleSubmit((d) => addCard.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">اسم البنك</label>
            <input {...form.register('bankName')} placeholder="بنك مصر" className="input-field" />
            {form.formState.errors.bankName && <p className="text-red-400 text-xs mt-1">{form.formState.errors.bankName.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">نوع البطاقة</label>
            <select {...form.register('cardType')} className="input-field">
              <option value="visa">Visa</option>
              <option value="mastercard">Mastercard</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">رقم البطاقة (اختياري - سيُولَّد تلقائياً)</label>
            <input {...form.register('cardNumber')} placeholder="16 رقم" maxLength={16} className="input-field" dir="ltr" />
            {form.formState.errors.cardNumber && <p className="text-red-400 text-xs mt-1">{form.formState.errors.cardNumber.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">الرقم السري</label>
            <input {...form.register('password')} type="password" placeholder="••••" className="input-field" />
            {form.formState.errors.password && <p className="text-red-400 text-xs mt-1">{form.formState.errors.password.message}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">إلغاء</button>
            <button type="submit" disabled={addCard.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {addCard.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              إضافة
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteCard.mutate(deleteId)}
        title="حذف البطاقة"
        description="سيتم حذف البطاقة والحساب المرتبط بها نهائياً."
        loading={deleteCard.isPending}
      />
    </div>
  );
}
