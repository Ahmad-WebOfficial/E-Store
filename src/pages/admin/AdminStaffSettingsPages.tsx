import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save } from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { StaffMember } from '../../types';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';

const ALL_PERMISSIONS = [
  'Products',
  'Orders',
  'POS System',
  'Crop Purchasing',
  'Crop Inventory',
  'Farmers',
  'Accounts',
  'Reports',
  'Staff Management',
  'Settings',
];

export const AdminStaffPage: React.FC = () => {
  const { staff, addStaffMember, updateStaffMember, deleteStaffMember } = useAgriMart();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'POS Cashier' as StaffMember['role'],
    status: 'Active' as StaffMember['status'],
    permissions: ['POS System', 'Orders'] as string[],
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      email: '',
      phone: '',
      role: 'POS Cashier',
      status: 'Active',
      permissions: ['POS System', 'Orders'],
    });
    setModalOpen(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditing(member);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      role: member.role,
      status: member.status,
      permissions: member.permissions,
    });
    setModalOpen(true);
  };

  const togglePerm = (perm: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateStaffMember(editing.id, form);
    } else {
      addStaffMember(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Staff Management</h1>
          <p className="text-sm text-[#64748B]">
            Manage store managers, POS cashiers, procurement officers, and permissions
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[740px]">
          <thead className="bg-[#F7FAF7] border-b border-[#E5E7EB] text-xs text-[#64748B]">
            <tr>
              <th className="py-3 px-4">Staff Member</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Permissions</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {staff.map((member) => (
              <tr key={member.id} className="hover:bg-[#F7FAF7]">
                <td className="py-3 px-4">
                  <p className="font-bold text-[#17251C]">{member.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {member.email} · {member.phone}
                  </p>
                </td>
                <td className="py-3 px-4 font-semibold">{member.role}</td>
                <td className="py-3 px-4 text-xs text-[#64748B]">
                  {member.permissions.join(', ')}
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() =>
                      updateStaffMember(member.id, {
                        status: member.status === 'Active' ? 'Inactive' : 'Active',
                      })
                    }
                    title="Click to toggle status"
                  >
                    <StatusBadge status={member.status} />
                  </button>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(member)}
                      aria-label={`Edit ${member.name}`}
                      className="w-8 h-8 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#087A35] hover:bg-[#EAF7EC]"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStaffMember(member.id)}
                      aria-label={`Remove ${member.name}`}
                      className="w-8 h-8 rounded-[8px] border border-[#E5E7EB] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Staff: ${editing.name}` : 'Add Staff Member'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <FormInput
              label="Phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <SelectInput
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as StaffMember['role'] })}
              options={[
                { label: 'Super Admin', value: 'Super Admin' },
                { label: 'Store Manager', value: 'Store Manager' },
                { label: 'POS Cashier', value: 'POS Cashier' },
                { label: 'Crop Procurement Officer', value: 'Crop Procurement Officer' },
                { label: 'Accountant', value: 'Accountant' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#17251C]">Module Permissions</label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_PERMISSIONS.map((perm) => (
                <label key={perm} className="flex items-center gap-2 text-xs text-[#17251C]">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(perm)}
                    onChange={() => togglePerm(perm)}
                    className="accent-[#087A35]"
                  />
                  <span>{perm}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
          >
            {editing ? 'Update Staff Member' : 'Add Staff Member'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useAgriMart();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#17251C]">Store &amp; Business Settings</h1>
        <p className="text-sm text-[#64748B]">
          Configure business profile, PKR currency, tax rate, shipping charges, and alerts
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-6"
      >
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#17251C] border-b border-[#E5E7EB] pb-2">
            Business Profile &amp; Contact Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Business Name"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
            <FormInput
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <FormInput
              label="Support Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <FormInput
            label="Business Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <FormInput
            label="Opening Hours"
            value={form.hours}
            onChange={(e) => setForm({ ...form, hours: e.target.value })}
            required
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#17251C] border-b border-[#E5E7EB] pb-2">
            Currency, Tax &amp; Shipping Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <FormInput label="Currency" value={form.currency} disabled />
            <FormInput
              label="POS Tax Rate (%)"
              type="number"
              value={form.taxRatePercent}
              onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
            />
            <FormInput
              label="Standard Shipping (PKR)"
              type="number"
              value={form.shippingFee}
              onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })}
            />
            <FormInput
              label="Free Shipping Over (PKR)"
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-bold text-[#17251C] border-b border-[#E5E7EB] pb-2">
            Notification Settings
          </h2>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifyNewOrders}
              onChange={(e) => setForm({ ...form, notifyNewOrders: e.target.checked })}
              className="accent-[#087A35]"
            />
            <span>Notify admin on new online orders</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifyLowStock}
              onChange={(e) => setForm({ ...form, notifyLowStock: e.target.checked })}
              className="accent-[#087A35]"
            />
            <span>Alert when product stock drops below 20 units</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifyCropRequests}
              onChange={(e) => setForm({ ...form, notifyCropRequests: e.target.checked })}
              className="accent-[#087A35]"
            />
            <span>Alert when farmers submit new crop sale requests</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2.5 rounded-[10px] border border-[#E5E7EB] text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
          >
            Restore Default Mock Data
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
