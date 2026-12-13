import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Search, ShieldCheck, UserPlus, ArrowRight } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';

export function AdminDashboardPage() {
  const { users, invoices, emailCampaigns, emailProviders, supportTickets, notifications } = useApp();
  const activeUsers = users.filter((u) => u.status === 'نشط').length;
  const totalRevenue = invoices.reduce((acc, i) => acc + i.amount, 0);
  const connectedProviders = emailProviders.filter((p) => p.status === 'متصل').length;

  const monthlyDeliveries = [
    { month: 'يوليو', sent: 14.2, delivered: 14.0 },
    { month: 'أغسطس', sent: 15.1, delivered: 14.9 },
    { month: 'سبتمبر', sent: 16.4, delivered: 16.2 },
    { month: 'أكتوبر', sent: 17.0, delivered: 16.8 },
    { month: 'نوفمبر', sent: 17.8, delivered: 17.6 },
    { month: 'ديسمبر', sent: 18.4, delivered: 18.3 },
  ];

  return (
    <AdminLayout
      title="لوحة المعلومات الرئيسية"
      actions={
        <>
          <Link
            to="/admin/users/create"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            إضافة مستخدم
          </Link>
          <Link
            to="/admin/email/campaigns/create"
            className="px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            حملة بريدية جديدة
          </Link>
        </>
      }
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">المستخدمون النشطون</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {activeUsers} / {users.length}
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-2">حالة الهوية: مستقر</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">إجمالي الفوترة الشهرية</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {totalRevenue.toLocaleString('en-US')} ر.س
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">دورة ديسمبر 2026</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">مزودو البريد المتصلون</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {connectedProviders} / {emailProviders.length}
          </div>
          <div className="text-xs text-blue-700 dark:text-blue-400 mt-2">
            <Link to="/admin/email/dashboard" className="hover:underline">لوحة البريد الإلكتروني</Link>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">تذاكر الدعم المفتوحة</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {supportTickets.filter((t) => t.status !== 'مغلقة').length}
          </div>
          <div className="text-xs text-amber-700 dark:text-amber-400 mt-2">
            <Link to="/admin/support" className="hover:underline">مراجعة التذاكر</Link>
          </div>
        </div>
      </div>

      {/* Main Split: Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                حجم الإرسال البريدي الشهري (بالمليون)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">مقارنة المرسل بالمسلّم فعلياً خلال النصف الثاني</p>
            </div>
            <Link to="/admin/email/analytics" className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap">
              التفاصيل الكاملة
            </Link>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-48 pt-4 min-w-[340px]">
              {monthlyDeliveries.map((m) => (
                <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                    {m.delivered}M
                  </span>
                  <div className="w-full max-w-[40px] bg-slate-100 dark:bg-slate-800 rounded-t-md flex items-end h-32 overflow-hidden">
                    <div
                      className="w-full bg-blue-700 dark:bg-blue-500 rounded-t-md"
                      style={{ height: `${(m.delivered / 20) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">أحدث التنبيهات والحملات</h2>
            <Link to="/admin/activity-logs" className="text-xs text-blue-700 dark:text-blue-400 hover:underline">
              سجل النشاطات
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="py-3 space-y-1">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{n.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>{n.channel}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">{n.sentAt}</span>
                </div>
              </div>
            ))}
            {emailCampaigns.slice(0, 2).map((c) => (
              <div key={c.id} className="py-3 space-y-1">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{c.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>{c.status}</span>
                  <span>·</span>
                  <span className="tabular-nums">{c.sentCount.toLocaleString('en-US')} مستلم</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminUsersPage() {
  const { users, authUser, hasPermission, updateUserStatus, deleteUser } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('الكل');

  const filtered = users.filter((u) => {
    const matchText =
      !search.trim() ||
      u.name.includes(search) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.includes(search) ||
      u.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'الكل' || u.status === statusFilter;
    return matchText && matchStatus;
  });

  return (
    <AdminLayout
      title="إدارة المستخدمين"
      actions={
        <Link
          to="/admin/users/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>إضافة مستخدم</span>
        </Link>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم، الرقم، البريد، أو الدور..."
              className="w-full pr-9 pl-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-full overflow-x-auto self-start">
            {['الكل', 'نشط', 'بانتظار التفعيل', 'موقوف'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  statusFilter === st ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">المستخدم</th>
                <th className="py-3 px-4 font-semibold">الدور الوظيفي</th>
                <th className="py-3 px-4 font-semibold">القسم</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
                <th className="py-3 px-4 font-semibold">تاريخ الإضافة / المنفذ</th>
                <th className="py-3 px-4 font-semibold">آخر تحديث</th>
                <th className="py-3 px-4 font-semibold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <Link to={`/admin/users/${u.id}`} className="font-semibold text-slate-900 dark:text-white hover:text-blue-700">
                      {u.name}
                    </Link>
                    <div className="font-mono text-[11px] text-slate-500" dir="ltr">{u.id} · {u.email}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    <div>{u.role}</div>
                    {u.roleCode && <div className="font-mono text-[10px] text-slate-400" dir="ltr">{u.roleCode}</div>}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{u.department}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-medium ${
                        u.status === 'نشط'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : u.status === 'موقوف'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 tabular-nums">
                    <div className="font-mono">{u.createdAt}</div>
                    {u.createdBy && <div className="font-mono text-[10px] text-slate-400" dir="ltr">by {u.createdBy}</div>}
                  </td>
                  <td className="py-3 px-4 text-slate-500 tabular-nums">
                    <div className="font-mono">{u.updatedAt || '—'}</div>
                    {u.updatedBy && <div className="font-mono text-[10px] text-slate-400" dir="ltr">by {u.updatedBy}</div>}
                  </td>
                  <td className="py-3 px-4 flex items-center gap-3">
                    <Link to={`/admin/users/${u.id}`} className="text-blue-700 dark:text-blue-400 hover:underline">
                      تفاصيل
                    </Link>
                    <button
                      type="button"
                      onClick={() => updateUserStatus(u.id, u.status === 'نشط' ? 'موقوف' : 'نشط')}
                      className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      {u.status === 'نشط' ? 'إيقاف' : 'تفعيل'}
                    </button>
                    {hasPermission('users.manage') && u.id !== authUser.id && (
                      <button
                        type="button"
                        onClick={() => deleteUser(u.id)}
                        className="text-red-600 dark:text-red-400 hover:underline"
                      >
                        حذف
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminUserCreatePage() {
  const { addUser, roles, departments, teams } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+966 50 000 0000');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(roles[0]?.name || 'مدير النظام العام');
  const [department, setDepartment] = useState(departments[0]?.name || 'الهندسة والاعتمادية');
  const [team, setTeam] = useState(teams[0]?.name || 'فريق البنية السحابية');
  const [twoFactor, setTwoFactor] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const newId = addUser({
      name,
      email,
      phone,
      role,
      department,
      team,
      status: 'نشط',
      twoFactor,
      ...(password.trim().length >= 6 ? { password: password.trim() } : {}),
    });
    navigate(`/admin/users/${newId}`);
  };

  return (
    <AdminLayout
      title="إضافة مستخدم جديد"
      actions={
        <Link to="/admin/users" className="text-xs text-slate-600 dark:text-slate-400 hover:underline inline-flex items-center gap-1">
          <ArrowRight className="w-3.5 h-3.5" />
          <span>قائمة المستخدمين</span>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الاسم الكامل</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">البريد الإلكتروني</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">رقم الجوال</label>
            <input
              type="text"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">كلمة مرور الدخول (اختياري · 6 أحرف+)</label>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="لتفعيل الدخول المباشر لهذا المستخدم"
              className="w-full px-3.5 py-2 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الدور الوظيفي</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {roles.map((r) => <option key={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">القسم</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {departments.map((d) => <option key={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-medium">الفريق</label>
            <select
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {teams.map((t) => <option key={t.id}>{t.name}</option>)}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="w-4 h-4 accent-blue-700" />
          <span>إلزام المستخدم بتفعيل المصادقة الثنائية عند أول تسجيل دخول</span>
        </label>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            حفظ وإنشاء الحساب
          </button>
          <Link to="/admin/users" className="px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg">
            إلغاء
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
}

export function AdminUserDetailPage() {
  const { id } = useParams();
  const { users, roles, departments, updateUserStatus, updateUserDetails, setUserCredentials } = useApp();
  const user = users.find((u) => u.id === id) || users[0];
  const [selectedRole, setSelectedRole] = useState(user?.role || '');
  const [selectedDept, setSelectedDept] = useState(user?.department || '');
  const [newPassword, setNewPassword] = useState('');

  if (!user) {
    return (
      <AdminLayout title="تفاصيل المستخدم">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500">
          لم يتم العثور على بيانات المستخدم.
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={`تفاصيل المستخدم: ${user.name}`}
      actions={
        <button
          type="button"
          onClick={() => updateUserStatus(user.id, user.status === 'نشط' ? 'موقوف' : 'نشط')}
          className="px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          {user.status === 'نشط' ? 'إيقاف الحساب مؤقتاً' : 'إعادة تفعيل الحساب'}
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="font-display text-base font-bold">البيانات التعريفية وسجل التعديلات</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">رقم المستخدم</span><span className="font-mono" dir="ltr">{user.id}</span></div>
            <div><span className="text-xs text-slate-500 block">الحالة الحالية</span><span className="font-semibold">{user.status}</span></div>
            <div><span className="text-xs text-slate-500 block">البريد الإلكتروني</span><span className="font-mono" dir="ltr">{user.email}</span></div>
            <div><span className="text-xs text-slate-500 block">رقم الجوال</span><span className="font-mono" dir="ltr">{user.phone}</span></div>
            <div><span className="text-xs text-slate-500 block">القسم</span><span>{user.department}</span></div>
            <div><span className="text-xs text-slate-500 block">الفريق</span><span>{user.team}</span></div>
            <div><span className="text-xs text-slate-500 block">تمت الإضافة بواسطة</span><span className="font-mono text-xs" dir="ltr">{user.createdBy || 'usr-101'} · {user.createdAt}</span></div>
            <div><span className="text-xs text-slate-500 block">آخر تحديث بواسطة</span><span className="font-mono text-xs" dir="ltr">{user.updatedBy ? `${user.updatedBy} · ${user.updatedAt}` : '—'}</span></div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUserDetails(user.id, selectedRole || user.role, selectedDept || user.department);
            }}
            className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">تعديل الدور الوظيفي والقسم</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={selectedRole || user.role}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                {roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
              </select>
              <select
                value={selectedDept || user.department}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
              حفظ التعديلات
            </button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (newPassword.trim().length < 6) return;
              const res = await setUserCredentials(user.id, newPassword.trim());
              if (res.ok) setNewPassword('');
            }}
            className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">تعيين أو تحديث كلمة مرور الدخول للمستخدم</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                minLength={6}
                required
                dir="ltr"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="كلمة مرور جديدة (6 أحرف+)"
                className="flex-1 px-3 py-2 text-xs text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
              <button type="submit" className="px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800">
                تعيين كلمة المرور
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold">الصلاحية والأمان</h2>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">الدور المعين</span><span className="font-semibold">{user.role}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">رمز الدور</span><span className="font-mono" dir="ltr">{user.roleCode || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">المصادقة الثنائية</span><span>{user.twoFactor ? 'مفعلة' : 'غير مفعلة'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">تاريخ الإنشاء</span><span className="font-mono tabular-nums">{user.createdAt}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">آخر نشاط</span><span>{user.lastLogin}</span></div>
          </div>
          <Link to="/admin/roles" className="block text-center py-2 text-xs font-medium text-blue-700 dark:text-blue-400 border border-slate-200 dark:border-slate-700 rounded-lg">
            تعديل صلاحيات الدور
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminRolesPage() {
  const { roles, addRole } = useApp();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [desc, setDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    addRole({ name, code: code.toUpperCase(), description: desc || 'دور مخصص', usersCount: 0, permissions: ['users.read'] });
    setName('');
    setCode('');
    setDesc('');
  };

  return (
    <AdminLayout title="إدارة الأدوار">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {roles.map((r) => (
            <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">{r.name}</span>
                  <span className="font-mono text-[11px] text-slate-500">{r.code}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{r.description}</p>
              </div>
              <div className="text-xs text-slate-500 tabular-nums shrink-0">
                {r.usersCount} مستخدمين · {r.permissions.length} صلاحيات
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 self-start">
          <h2 className="font-display text-base font-bold">إضافة دور جديد</h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم الدور (مثال: مشرف الفواتير)"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <input
            type="text"
            required
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="BILLING_VIEWER"
            className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <textarea
            rows={2}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="وصف مختصر لنطاق الصلاحيات"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center justify-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>حفظ الدور</span>
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminPermissionsPage() {
  const { permissionMatrix, togglePermission } = useApp();
  const perms = [
    { key: 'users.manage', label: 'إنشاء وتعديل وتعطيل المستخدمين', group: 'الهوية' },
    { key: 'roles.manage', label: 'تعيين الأدوار ومصفوفة الصلاحيات', group: 'الهوية' },
    { key: 'billing.invoices', label: 'إصدار الفواتير ومطابقة المدفوعات', group: 'المالية' },
    { key: 'email.providers', label: 'تهيئة مزودي SMTP ومفاتيح API', group: 'البريد' },
    { key: 'email.campaigns', label: 'إطلاق وإيقاف الحملات البريدية', group: 'البريد' },
    { key: 'security.audit', label: 'الاطلاع على سجلات التدقيق والجلسات', group: 'الأمان' },
  ];
  const roleCols = ['مدير النظام', 'مشرف البريد', 'مدير المالية', 'مراقب أمني'];

  return (
    <AdminLayout title="إدارة الصلاحيات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
            <tr>
              <th className="py-3 px-4 font-semibold">الصلاحية</th>
              <th className="py-3 px-4 font-semibold">النطاق</th>
              {roleCols.map((c) => <th key={c} className="py-3 px-4 text-center font-semibold">{c}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {perms.map((p) => (
              <tr key={p.key}>
                <td className="py-3 px-4">
                  <div className="font-medium text-slate-900 dark:text-white">{p.label}</div>
                  <div className="font-mono text-[11px] text-slate-500" dir="ltr">{p.key}</div>
                </td>
                <td className="py-3 px-4 text-slate-500">{p.group}</td>
                {roleCols.map((_, idx) => {
                  const k = `${p.key}-${idx}`;
                  return (
                    <td key={k} className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={!!permissionMatrix[k]}
                        onChange={() => togglePermission(p.key, idx)}
                        className="w-4 h-4 accent-blue-700 cursor-pointer"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminPermissionGroupsPage() {
  const groups = [
    { name: 'مجموعة العمليات الأمنية', count: 14, roles: 'مدير النظام، مراقب أمني', desc: 'تشمل إدارة الجلسات، النسخ الاحتياطي، وسجل التدقيق.' },
    { name: 'مجموعة البريد والمراسلات', count: 19, roles: 'مدير النظام، مشرف البريد', desc: 'تشمل المزودين، القوالب، الحملات، وقوائم الاستبعاد.' },
    { name: 'مجموعة الإدارة المالية', count: 11, roles: 'مدير النظام، مدير المالية', desc: 'تشمل الباقات، الاشتراكات، الفواتير، والمعاملات.' },
    { name: 'مجموعة النشر والمحتوى', count: 8, roles: 'محرر المحتوى', desc: 'تشمل المقالات، التصنيفات، ومدير الملفات.' },
  ];

  return (
    <AdminLayout title="مجموعات الصلاحيات">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {groups.map((g) => (
          <div key={g.name} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>{g.count} أذونات مجمعة</span>
              </span>
              <span>{g.roles}</span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{g.name}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{g.desc}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminDepartmentsPage() {
  const { departments, addDepartment } = useApp();
  const [name, setName] = useState('');
  const [manager, setManager] = useState('');

  return (
    <AdminLayout title="إدارة الأقسام">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">القسم</th>
                <th className="py-3 px-4 font-semibold">مدير القسم</th>
                <th className="py-3 px-4 font-semibold">الأعضاء</th>
                <th className="py-3 px-4 font-semibold">الميزانية</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {departments.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{d.name}</td>
                  <td className="py-3 px-4">{d.manager}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{d.membersCount}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{d.budget}</td>
                  <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400">{d.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !manager.trim()) return;
            addDepartment({ name, manager, membersCount: 1, budget: '120,000 ر.س', status: 'نشط' });
            setName('');
            setManager('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 self-start"
        >
          <h2 className="font-display text-base font-bold">إنشاء قسم جديد</h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم القسم"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <input
            type="text"
            required
            value={manager}
            onChange={(e) => setManager(e.target.value)}
            placeholder="اسم مدير القسم"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إضافة القسم
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminTeamsPage() {
  const { teams, departments, addTeam } = useApp();
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(departments[0]?.name || '');
  const [lead, setLead] = useState('');

  return (
    <AdminLayout title="إدارة الفرق">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {teams.map((t) => (
            <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
              <div className="text-xs text-slate-500">{t.department}</div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">{t.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{t.focus}</p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>القائد: {t.lead}</span>
                <span className="font-mono tabular-nums">{t.membersCount} أعضاء</span>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !lead.trim()) return;
            addTeam({ name, department, lead, membersCount: 3, focus: 'عمليات تشغيلية متخصصة' });
            setName('');
            setLead('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 self-start"
        >
          <h2 className="font-display text-base font-bold">تشكيل فريق عمل</h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم الفريق"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {departments.map((d) => <option key={d.id}>{d.name}</option>)}
          </select>
          <input
            type="text"
            required
            value={lead}
            onChange={(e) => setLead(e.target.value)}
            placeholder="قائد الفريق"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إنشاء الفريق
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
