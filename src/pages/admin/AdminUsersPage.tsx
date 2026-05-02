import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { formatDate } from '@/utils';
import { PageHeader, StatusBadge, ConfirmDialog, Skeleton, Pagination } from '@/components/ui';
import { Search, UserX, UserCheck, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState<{ type: 'block' | 'unblock' | 'delete'; id: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: () => adminApi.getUsers(page, 10, search),
  });

  const users = data?.data?.data || [];

  const blockUser = useMutation({
    mutationFn: (id: string) => adminApi.blockUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setConfirm(null); toast.success('تم حظر المستخدم'); },
  });

  const unblockUser = useMutation({
    mutationFn: (id: string) => adminApi.unblockUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setConfirm(null); toast.success('تم رفع الحظر'); },
  });

  const deleteUser = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setConfirm(null); toast.success('تم حذف المستخدم'); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'حدث خطأ'),
  });

  const handleConfirm = () => {
    if (!confirm) return;
    if (confirm.type === 'block') blockUser.mutate(confirm.id);
    else if (confirm.type === 'unblock') unblockUser.mutate(confirm.id);
    else deleteUser.mutate(confirm.id);
  };

  const isLoading2 = blockUser.isPending || unblockUser.isPending || deleteUser.isPending;

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة المستخدمين" subtitle={`${users.length} مستخدم`} />

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="البحث بالاسم أو البريد..."
          className="input-field pr-11"
        />
      </div>

      <div className="card-glass overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-right">
                  <th className="px-6 py-4 font-medium">المستخدم</th>
                  <th className="px-6 py-4 font-medium">الدور</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">تاريخ التسجيل</th>
                  <th className="px-6 py-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user._id} className="table-row">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-navy-700 border border-white/10 flex items-center justify-center text-xs font-bold text-gold-400">
                          {user.fullName?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">{user.fullName}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${user.role === 'admin' ? 'bg-gold-500/10 text-gold-400' : 'bg-slate-500/10 text-slate-400'}`}>
                        {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                      </span>
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={user.status} /></td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.status === 'Active' ? (
                          <button onClick={() => setConfirm({ type: 'block', id: user._id })} className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-colors" title="حظر">
                            <UserX className="w-4 h-4" />
                          </button>
                        ) : (
                          <button onClick={() => setConfirm({ type: 'unblock', id: user._id })} className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-colors" title="رفع الحظر">
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => setConfirm({ type: 'delete', id: user._id })} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
        onConfirm={handleConfirm}
        title={confirm?.type === 'delete' ? 'حذف المستخدم' : confirm?.type === 'block' ? 'حظر المستخدم' : 'رفع الحظر'}
        description={
          confirm?.type === 'delete' ? 'سيتم حذف هذا المستخدم نهائياً.' :
          confirm?.type === 'block' ? 'سيتم حظر هذا المستخدم من الوصول.' :
          'سيتمكن المستخدم من الوصول مجدداً.'
        }
        loading={isLoading2}
        variant={confirm?.type === 'delete' ? 'danger' : 'warning'}
      />
    </div>
  );
}
