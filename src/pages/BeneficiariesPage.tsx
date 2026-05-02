import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { beneficiaryApi } from '@/api';
import { EmptyState, PageHeader, ConfirmDialog, Modal, Skeleton } from '@/components/ui';
import { Users2, Plus, Trash2, Loader2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

const schema = z.object({
  accountNumber: z.string().min(5, 'رقم الحساب مطلوب'),
  bankName: z.string().min(2, 'اسم البنك مطلوب'),
  nickName: z.string().min(2, 'الاسم المختصر مطلوب'),
});

export default function BeneficiariesPage() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: () => beneficiaryApi.getAll(),
  });

  const form = useForm({ resolver: zodResolver(schema) });

  const addBenef = useMutation({
    mutationFn: (d: any) => beneficiaryApi.add(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['beneficiaries'] }); setShowAdd(false); form.reset(); toast.success('تمت إضافة المستفيد'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const deleteBenef = useMutation({
    mutationFn: (id: string) => beneficiaryApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['beneficiaries'] }); setDeleteId(null); toast.success('تم حذف المستفيد'); },
  });

  const beneficiaries = data?.data?.data || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="المستفيدون"
        subtitle="إدارة قائمة المستفيدين من التحويلات"
        action={
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> إضافة مستفيد
          </button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : beneficiaries.length === 0 ? (
        <EmptyState
          icon={<Users2 className="w-8 h-8" />}
          title="لا يوجد مستفيدون"
          description="أضف مستفيدين لتتمكن من التحويل إليهم"
          action={<button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> إضافة مستفيد</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {beneficiaries.map((b: any) => (
            <div key={b._id} className="card-glass p-5 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-blue-400">{b.nickName[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">{b.nickName}</p>
                    <p className="text-xs text-slate-500">{b.bankName}</p>
                  </div>
                </div>
                <button
                  onClick={() => setDeleteId(b._id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-navy-900/60 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">رقم الحساب</p>
                <p className="font-mono text-sm text-slate-300">{b.accountNumber}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="إضافة مستفيد جديد">
        <form onSubmit={form.handleSubmit((d) => addBenef.mutate(d))} className="space-y-4">
          {[
            { name: 'nickName', label: 'الاسم المختصر', placeholder: 'مثال: محمد أحمد' },
            { name: 'bankName', label: 'اسم البنك', placeholder: 'مثال: بنك مصر' },
            { name: 'accountNumber', label: 'رقم الحساب', placeholder: 'رقم الحساب البنكي' },
          ].map(({ name, label, placeholder }) => (
            <div key={name}>
              <label className="text-sm text-slate-400 mb-1.5 block">{label}</label>
              <input {...form.register(name as any)} placeholder={placeholder} className="input-field" />
              {form.formState.errors[name as keyof typeof form.formState.errors] && (
                <p className="text-red-400 text-xs mt-1">
                  {(form.formState.errors[name as keyof typeof form.formState.errors] as any)?.message}
                </p>
              )}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">إلغاء</button>
            <button type="submit" disabled={addBenef.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {addBenef.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              إضافة
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteBenef.mutate(deleteId)}
        title="حذف المستفيد"
        description="سيتم حذف هذا المستفيد من قائمتك."
        loading={deleteBenef.isPending}
      />
    </div>
  );
}
