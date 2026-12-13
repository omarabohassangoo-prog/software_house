import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, FileText, FolderOpen, Printer, Send, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { PRICING_PLANS } from '../data/platformData';
import { useApp } from '../context/AppContext';

export function AdminSubscriptionsPage() {
  const { subscriptions } = useApp();

  return (
    <AdminLayout title="إدارة الاشتراكات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">المؤسسة</th>
              <th className="py-3 px-4 font-semibold">الباقة</th>
              <th className="py-3 px-4 font-semibold">الدورة</th>
              <th className="py-3 px-4 font-semibold">القيمة</th>
              <th className="py-3 px-4 font-semibold">التجديد القادم</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {subscriptions.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{s.organization}</td>
                <td className="py-3 px-4">{s.plan}</td>
                <td className="py-3 px-4">{s.cycle}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{s.amount.toLocaleString('en-US')} ر.س</td>
                <td className="py-3 px-4 font-mono tabular-nums">{s.renewalDate}</td>
                <td className="py-3 px-4">
                  <span className={s.status === 'ساري' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-amber-600 font-medium'}>
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminPlansPage() {
  return (
    <AdminLayout title="إدارة الباقات">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRICING_PLANS.map((p) => (
          <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <div className="text-xs text-slate-500">{p.audience}</div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">{p.name}</h2>
            </div>
            <div className="font-mono text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
              {p.monthlyPrice} {p.currency} / شهر
            </div>
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              {p.limits.map((l) => (
                <div key={l.label} className="flex justify-between gap-2">
                  <span className="text-slate-500">{l.label}</span>
                  <span className="font-medium tabular-nums">{l.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminPaymentsPage() {
  const { payments } = useApp();

  return (
    <AdminLayout title="إدارة المدفوعات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">مرجع الدفع</th>
              <th className="py-3 px-4 font-semibold">العميل</th>
              <th className="py-3 px-4 font-semibold">وسيلة الدفع</th>
              <th className="py-3 px-4 font-semibold">التاريخ</th>
              <th className="py-3 px-4 font-semibold">المبلغ</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-mono">{p.id}</td>
                <td className="py-3 px-4 font-semibold">{p.client}</td>
                <td className="py-3 px-4">{p.method}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{p.date}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{p.amount.toLocaleString('en-US')} ر.س</td>
                <td className="py-3 px-4">
                  <span className={p.status === 'مؤكدة' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-red-600 font-medium'}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminInvoicesPage() {
  const { invoices, markInvoicePaid, showToast } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedInvoice = invoices.find((inv) => inv.id === selectedId) || null;

  const handleExportCsv = () => {
    const rows = [
      ['InvoiceNumber', 'Client', 'IssueDate', 'DueDate', 'NetAmount', 'Tax', 'Total', 'Status'],
      ...invoices.map((i) => [
        i.number,
        `"${i.client}"`,
        i.issueDate,
        i.dueDate,
        String(i.amount),
        String(i.tax),
        String(i.amount + i.tax),
        i.status,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mihwar-invoices.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير سجل الفواتير بصيغة CSV');
  };

  return (
    <AdminLayout
      title="إدارة الفواتير"
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تصدير CSV</span>
        </button>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">رقم الفاتورة</th>
              <th className="py-3 px-4 font-semibold">العميل</th>
              <th className="py-3 px-4 font-semibold">الإصدار</th>
              <th className="py-3 px-4 font-semibold">الاستحقاق</th>
              <th className="py-3 px-4 font-semibold">الصافي + الضريبة</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
              <th className="py-3 px-4 font-semibold">التتبع</th>
              <th className="py-3 px-4 font-semibold">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3 px-4 font-mono font-semibold">{inv.number}</td>
                <td className="py-3 px-4">{inv.client}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{inv.issueDate}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{inv.dueDate}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{(inv.amount + inv.tax).toLocaleString('en-US')} ر.س</td>
                <td className="py-3 px-4">
                  <span className={inv.status === 'مدفوعة' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : inv.status === 'متأخرة' ? 'text-red-600 font-medium' : 'text-amber-600 font-medium'}>
                    {inv.status}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                  {inv.updatedBy || inv.createdBy || '—'}
                </td>
                <td className="py-3 px-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedId(inv.id)}
                    className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-blue-700"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة</span>
                  </button>
                  {inv.status !== 'مدفوعة' ? (
                    <button
                      type="button"
                      onClick={() => markInvoicePaid(inv.id)}
                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      تأكيد التحصيل
                    </button>
                  ) : (
                    <span className="text-slate-400">مكتملة</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs text-slate-500">فاتورة ضريبية إلكترونية</div>
                <h2 className="font-mono text-lg font-bold text-slate-900 dark:text-white">{selectedInvoice.number}</h2>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="p-1.5 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-slate-500 block">الجهة المستفيدة</span><span className="font-semibold">{selectedInvoice.client}</span></div>
              <div><span className="text-slate-500 block">الحالة</span><span className="font-semibold">{selectedInvoice.status}</span></div>
              <div><span className="text-slate-500 block">تاريخ الإصدار</span><span className="font-mono tabular-nums">{selectedInvoice.issueDate}</span></div>
              <div><span className="text-slate-500 block">تاريخ الاستحقاق</span><span className="font-mono tabular-nums">{selectedInvoice.dueDate}</span></div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="px-4 py-2.5 flex justify-between"><span className="text-slate-500">المبلغ الصافي</span><span className="font-mono tabular-nums">{selectedInvoice.amount.toLocaleString('en-US')} ر.س</span></div>
              <div className="px-4 py-2.5 flex justify-between"><span className="text-slate-500">ضريبة القيمة المضافة (15%)</span><span className="font-mono tabular-nums">{selectedInvoice.tax.toLocaleString('en-US')} ر.س</span></div>
              <div className="px-4 py-3 flex justify-between font-bold text-sm"><span>الإجمالي المستحق</span><span className="font-mono text-blue-700 dark:text-blue-400 tabular-nums">{(selectedInvoice.amount + selectedInvoice.tax).toLocaleString('en-US')} ر.س</span></div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة الفاتورة</span>
              </button>
              {selectedInvoice.status !== 'مدفوعة' && (
                <button
                  type="button"
                  onClick={() => markInvoicePaid(selectedInvoice.id)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  تأكيد السداد الفوري
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminTransactionsPage() {
  const { transactions } = useApp();

  return (
    <AdminLayout title="إدارة المعاملات المالية">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">رقم القيد</th>
              <th className="py-3 px-4 font-semibold">النوع</th>
              <th className="py-3 px-4 font-semibold">الحساب المقابل</th>
              <th className="py-3 px-4 font-semibold">التاريخ والوقت</th>
              <th className="py-3 px-4 font-semibold">المبلغ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {transactions.map((t) => (
              <tr key={t.id}>
                <td className="py-3 px-4 font-mono">{t.id}</td>
                <td className="py-3 px-4">{t.type}</td>
                <td className="py-3 px-4 font-medium">{t.account}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{t.time}</td>
                <td className="py-3 px-4 font-mono tabular-nums" dir="ltr">{t.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminContentPage() {
  const { contentEntries, addContentEntry, deleteContentEntry, authUser } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('هندسة البريد');

  return (
    <AdminLayout title="إدارة المحتوى">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">العنوان</th>
                <th className="py-3 px-4 font-semibold">التصنيف</th>
                <th className="py-3 px-4 font-semibold">الكاتب / المعرف</th>
                <th className="py-3 px-4 font-semibold">التاريخ</th>
                <th className="py-3 px-4 font-semibold">المشاهدات</th>
                <th className="py-3 px-4 font-semibold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {contentEntries.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-semibold">{c.title}</td>
                  <td className="py-3 px-4 text-slate-500">{c.category}</td>
                  <td className="py-3 px-4">
                    <div>{c.author}</div>
                    <div className="font-mono text-[11px] text-slate-400">{c.createdBy || '—'}</div>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-500">
                    {(c.updatedAt || c.createdAt || '').slice(0, 10) || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">{c.views.toLocaleString('en-US')}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => deleteContentEntry(c.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                      aria-label="حذف المحتوى"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            addContentEntry({ title, category, author: authUser.name || 'عبدالله السبيعي', status: 'منشور' });
            setTitle('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 self-start"
        >
          <h2 className="font-display text-base font-bold">نشر مقال أو صفحة جديدة</h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان المحتوى"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option>هندسة البريد</option>
            <option>الأمن والحوكمة</option>
            <option>البنية التحتية</option>
            <option>المالية والامتثال</option>
          </select>
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            حفظ ونشر
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminCategoriesPage() {
  const { categories, addCategory } = useApp();
  const [newName, setNewName] = useState('');

  return (
    <AdminLayout title="إدارة التصنيفات">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {categories.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">{c.name}</div>
                <div className="font-mono text-slate-500">{c.slug}</div>
              </div>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">{c.count} عناصر</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            addCategory(newName.trim());
            setNewName('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 self-start"
        >
          <h2 className="font-display text-base font-bold">إضافة تصنيف</h2>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="اسم التصنيف"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إضافة
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminFilesPage() {
  const { files, addFile, deleteFile } = useApp();
  const [fileName, setFileName] = useState('');
  const [folder, setFolder] = useState('التقارير');

  return (
    <AdminLayout title="إدارة الملفات">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {files.map((f) => (
            <div key={f.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <div className="font-mono font-medium text-slate-900 dark:text-white truncate" dir="ltr">{f.name}</div>
                  <div className="text-slate-500 flex items-center gap-2 mt-0.5">
                    <FolderOpen className="w-3 h-3" />
                    <span>{f.folder}</span>
                    <span>·</span>
                    <span className="tabular-nums">{f.size}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{f.date}</span>
                    {f.createdBy && (
                      <>
                        <span>·</span>
                        <span className="font-mono text-[11px]">{f.createdBy}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteFile(f.id)}
                className="p-1.5 text-slate-400 hover:text-red-600"
                aria-label="حذف الملف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = fileName.trim() || `export-report-${files.length + 1}.csv`;
            addFile(clean, folder);
            setFileName('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 self-start"
        >
          <h2 className="font-display text-base font-bold">تسجيل / رفع ملف جديد</h2>
          <input
            type="text"
            dir="ltr"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="quarterly-audit-2026.pdf"
            className="w-full px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option>التقارير</option>
            <option>المستندات القانونية</option>
            <option>المدونة التقنية</option>
            <option>الهوية البصرية</option>
          </select>
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            حفظ الملف
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminNotificationsPage() {
  const { notifications } = useApp();

  return (
    <AdminLayout
      title="إدارة الإشعارات"
      actions={
        <Link to="/admin/notifications/send" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          إرسال إشعار جديد
        </Link>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.map((n) => (
          <div key={n.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</div>
              <div className="text-slate-500">
                {n.channel} · الفئة المستهدفة: {n.audience}
              </div>
            </div>
            <div className="text-left shrink-0">
              <div className="font-mono text-slate-500 tabular-nums">{n.sentAt}</div>
              <div className="text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">نسبة القراءة: {n.readRate}</div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminNotificationsSendPage() {
  const { sendNotification } = useApp();
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState<'بريد إلكتروني' | 'داخل النظام' | 'تنبيه أمني'>('داخل النظام');
  const [audience, setAudience] = useState('جميع المستخدمين');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    sendNotification({ title, channel, audience });
    setSent(true);
    setTitle('');
  };

  return (
    <AdminLayout title="إرسال الإشعارات">
      <form onSubmit={handleSubmit} className="max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">نص الإشعار</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSent(false);
            }}
            placeholder="مثال: تحديث نافذة الصيانة الدورية يوم الجمعة"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">قناة البث</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as 'بريد إلكتروني' | 'داخل النظام' | 'تنبيه أمني')}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option value="داخل النظام">داخل النظام</option>
              <option value="بريد إلكتروني">بريد إلكتروني</option>
              <option value="تنبيه أمني">تنبيه أمني</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الفئة المستهدفة</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option>جميع المستخدمين</option>
              <option>مديرو الأنظمة</option>
              <option>فريق البريد</option>
              <option>عملاء الباقات المدفوعة</option>
            </select>
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          <Send className="w-3.5 h-3.5" />
          <span>إرسال الإشعار الآن</span>
        </button>
        {sent && <div className="text-xs text-emerald-700 dark:text-emerald-400">تم إرسال الإشعار وإضافته لسجل الإشعارات.</div>}
      </form>
    </AdminLayout>
  );
}

export function AdminMessagesPage() {
  const { messages, replyToMessage } = useApp();
  const [selectedId, setSelectedId] = useState(messages[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  const active = messages.find((t) => t.id === selectedId) || messages[0];

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    replyToMessage(active.id, replyText.trim());
    setReplyText('');
  };

  if (!active) {
    return (
      <AdminLayout title="إدارة الرسائل">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500">
          لا توجد رسائل مسجلة حالياً.
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="إدارة الرسائل">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden min-h-[420px]">
        <div className="lg:col-span-4 border-l border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {messages.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-right p-4 transition-colors ${
                t.id === active.id ? 'bg-blue-50/70 dark:bg-blue-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex justify-between text-xs text-slate-500">
                <span>{t.sender}</span>
                <span>{t.time}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{t.subject}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{active.subject}</h2>
              <div className="text-xs text-slate-500">من: {active.sender}</div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{active.body}</p>
            {active.replies.map((r, i) => (
              <div key={i} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200">
                <span className="font-semibold block mb-1">رد الإدارة:</span>
                {r}
              </div>
            ))}
          </div>

          <form onSubmit={handleReply} className="flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="اكتب ردك هنا..."
              className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
              إرسال الرد
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
