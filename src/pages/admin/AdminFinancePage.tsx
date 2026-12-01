import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, ArrowUpRight, ArrowDownLeft, Wallet } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { FinancialTransaction } from '../../types';
import { formatPKR } from '../../lib/utils';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';

export const AdminFinancePage: React.FC = () => {
  const { transactions, addTransaction } = useAgriMart();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab') || 'all';
  const [activeTab, setActiveTab] = useState<string>(tabParam);
  const [accountFilter, setAccountFilter] = useState<'All' | 'Cash Book' | 'Bank Account'>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    type: 'Income' as FinancialTransaction['type'],
    account: 'Cash Book' as FinancialTransaction['account'],
    category: 'Counter Revenue',
    description: '',
    reference: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    setActiveTab(searchParams.get('tab') || 'all');
  }, [searchParams]);

  const totalIncome = transactions
    .filter((t) => t.type === 'Income' || t.type === 'Customer Payment')
    .reduce((s, t) => s + t.amount, 0);

  const totalOutflow = transactions
    .filter(
      (t) => t.type === 'Expense' || t.type === 'Farmer Payment' || t.type === 'Supplier Payment'
    )
    .reduce((s, t) => s + t.amount, 0);

  const netPosition = totalIncome - totalOutflow;

  const filtered = transactions
    .filter((t) => {
      if (activeTab === 'income') return t.type === 'Income' || t.type === 'Customer Payment';
      if (activeTab === 'expenses') return t.type === 'Expense';
      if (activeTab === 'payments')
        return (
          t.type === 'Farmer Payment' ||
          t.type === 'Customer Payment' ||
          t.type === 'Supplier Payment'
        );
      return true;
    })
    .filter((t) => (accountFilter === 'All' ? true : t.account === accountFilter));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      type: form.type,
      account: form.account,
      category: form.category,
      description: form.description,
      reference: form.reference || 'MANUAL',
      amount: Number(form.amount),
      date: form.date,
    });
    setModalOpen(false);
    setForm({ ...form, description: '', reference: '', amount: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Accounts &amp; Finance</h1>
          <p className="text-sm text-[#64748B]">
            Cash Book, Bank Transactions, Farmer &amp; Supplier Settlements, and Profit &amp; Loss
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Record Transaction
        </button>
      </div>

      {/* P&L Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Total Income &amp; Receipts</p>
            <p className="text-2xl font-extrabold text-[#16A34A] tabular-nums mt-1">
              {formatPKR(totalIncome)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-[10px] bg-[#EAF7EC] text-[#16A34A] flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Total Expenses &amp; Payouts</p>
            <p className="text-2xl font-extrabold text-[#DC2626] tabular-nums mt-1">
              {formatPKR(totalOutflow)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-[10px] bg-red-50 text-[#DC2626] flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Net Cashflow Position</p>
            <p
              className={`text-2xl font-extrabold tabular-nums mt-1 ${
                netPosition >= 0 ? 'text-[#087A35]' : 'text-[#DC2626]'
              }`}
            >
              {formatPKR(netPosition)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-[10px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Ledger' },
            { id: 'income', label: 'Income' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'payments', label: 'Farmer / Customer / Supplier Payments' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setSearchParams(t.id === 'all' ? {} : { tab: t.id });
              }}
              className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? 'bg-[#087A35] text-white'
                  : 'bg-[#F7FAF7] text-[#64748B] hover:text-[#17251C]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value as typeof accountFilter)}
          className="h-9 px-3 text-xs font-semibold border border-[#E5E7EB] rounded-[8px] bg-white outline-none focus:border-[#087A35]"
        >
          <option value="All">All Accounts</option>
          <option value="Cash Book">Cash Book</option>
          <option value="Bank Account">Bank Account</option>
        </select>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[720px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Account</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Reference</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((txn) => {
              const isIn = txn.type === 'Income' || txn.type === 'Customer Payment';
              return (
                <tr key={txn.id} className="hover:bg-[#F7FAF7]">
                  <td className="py-3 px-4 text-xs text-[#64748B] tabular-nums">{txn.date}</td>
                  <td className="py-3 px-4 font-semibold">{txn.type}</td>
                  <td className="py-3 px-4 text-xs text-[#64748B]">{txn.account}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#17251C]">{txn.description}</p>
                    <p className="text-xs text-[#64748B]">{txn.category}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#64748B]">{txn.reference}</td>
                  <td
                    className={`py-3 px-4 text-right font-extrabold tabular-nums ${
                      isIn ? 'text-[#16A34A]' : 'text-[#DC2626]'
                    }`}
                  >
                    {isIn ? '+' : '-'}
                    {formatPKR(txn.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Financial Entry">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectInput
              label="Transaction Type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as FinancialTransaction['type'] })
              }
              options={[
                { label: 'Income', value: 'Income' },
                { label: 'Expense', value: 'Expense' },
                { label: 'Farmer Payment', value: 'Farmer Payment' },
                { label: 'Customer Payment', value: 'Customer Payment' },
                { label: 'Supplier Payment', value: 'Supplier Payment' },
              ]}
            />
            <SelectInput
              label="Account"
              value={form.account}
              onChange={(e) =>
                setForm({ ...form, account: e.target.value as FinancialTransaction['account'] })
              }
              options={[
                { label: 'Cash Book', value: 'Cash Book' },
                { label: 'Bank Account', value: 'Bank Account' },
              ]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <FormInput
              label="Amount (PKR)"
              type="number"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Reference #"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="e.g., INV-101"
            />
            <FormInput
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <FormInput
            label="Description"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Transaction details..."
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            Save Transaction
          </button>
        </form>
      </Modal>
    </div>
  );
};
