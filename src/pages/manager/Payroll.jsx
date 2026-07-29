import React, { useState, useEffect } from 'react';

const generatePayslip = (emp) => {
  return `AXCENTRA - EMPLOYEE PAYSLIP
${'='.repeat(40)}
Employee: ${emp.name}
ID: ${emp.id}
Department: ${emp.dept}
Pay Period: July 2026
${'='.repeat(40)}

EARNINGS
Basic Salary:        $${emp.basic.toLocaleString()}
HRA:                 $${emp.hra.toLocaleString()}
Bonus:               $${emp.bonus.toLocaleString()}

DEDUCTIONS
Tax & Deductions:   -$${emp.deductions.toLocaleString()}
${'='.repeat(40)}
NET SALARY:          $${emp.net.toLocaleString()}
Status: ${emp.status}
${'='.repeat(40)}
Generated: ${new Date().toLocaleString()}
`;
};

const downloadPayslip = (emp) => {
  const content = generatePayslip(emp);
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Payslip_${emp.name.replace(/\s+/g, '_')}_Jul2026.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const exportAllPayroll = (employees) => {
  const rows = ['ID,Name,Department,Basic,HRA,Bonus,Deductions,Net,Status'];
  employees.forEach(e => rows.push(`${e.id},${e.name},${e.dept},${e.basic},${e.hra},${e.bonus},${e.deductions},${e.net},${e.status}`));
  const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Payroll_July2026.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
import { Download, Wallet, TrendingUp, Users, Eye, FileText, Edit } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../utils/api';


const COLOR_LIST = ['bg-pink-100 text-pink-600','bg-blue-100 text-blue-600','bg-violet-100 text-violet-600','bg-amber-100 text-amber-600','bg-emerald-100 text-emerald-600'];
const makeAvatar = (name) => (name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

const payrollData = [
  { month: 'Feb', amount: 0 }, { month: 'Mar', amount: 0 }, { month: 'Apr', amount: 0 },
  { month: 'May', amount: 0 }, { month: 'Jun', amount: 0 }, { month: 'Jul', amount: 0 },
];


const Payroll = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editEmployee, setEditEmployee] = useState(null);
  const [editForm, setEditForm] = useState({ basic: 0, hra: 0, bonus: 0, deductions: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const data = await api.get('/manager/payroll');
      const list = Array.isArray(data) ? data : (data.payrolls || data.employees || []);
      setEmployees(list.map((e, i) => ({
        ...e,
        id: e._id || e.id || `EMP-${i}`,
        name: e.name || e.employeeName || 'Employee',
        dept: e.dept || e.department || '',
        basic: e.basicSalary || e.basic || 0,
        hra: e.allowances || e.hra || 0,
        bonus: e.bonus || 0,
        deductions: e.deductions || 0,
        net: e.netSalary || e.net || ((e.basicSalary || 0) + (e.allowances || 0) + (e.bonus || 0) - (e.deductions || 0)),
        status: e.payrollStatus || e.status || 'Pending',
        avatar: makeAvatar(e.name || e.employeeName),
        color: COLOR_LIST[i % COLOR_LIST.length],
      })));
    } catch {
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayroll(); }, []);

  const handleEditSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const basic = Number(editForm.basic);
      const hra = Number(editForm.hra);
      const bonus = Number(editForm.bonus);
      const deductions = Number(editForm.deductions);
      const net = basic + hra + bonus - deductions;
      await api.put(`/manager/payroll/${editEmployee.id}`, { basicSalary: basic, allowances: hra, bonus, deductions, netSalary: net });
      setEmployees(prev => prev.map(emp => emp.id === editEmployee.id ? { ...emp, basic, hra, bonus, deductions, net } : emp));
      setEditEmployee(null);
      alert('Salary updated successfully!');
    } catch (err) {
      alert('Failed to save: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const PayslipModal = ({ emp, onClose }) => (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="bg-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold">AXCENTRA</h2>
              <p className="text-blue-200 text-sm mt-1">Employee Payslip - July 2026</p>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white p-1">✕</button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full ${emp.color} flex items-center justify-center font-bold`}>{emp.avatar}</div>
            <div>
              <h3 className="font-semibold">{emp.name}</h3>
              <p className="text-blue-200 text-sm">{emp.dept} | {emp.id}</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Earnings</h4>
            {[
              ['Basic Salary', emp.basic],
              ['House Rent Allowance (HRA)', emp.hra],
              ['Bonus', emp.bonus],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-slate-600">{label}</span>
                <span className="font-medium text-slate-800">${value.toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Deductions</h4>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Tax & Deductions</span>
              <span className="font-medium text-red-500">-${emp.deductions.toLocaleString()}</span>
            </div>
          </div>
          <div className="border-t-2 border-blue-600 pt-4">
            <div className="flex justify-between">
              <span className="font-bold text-slate-800">Net Salary</span>
              <span className="font-bold text-2xl text-blue-600">${emp.net.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="primary" onClick={() => downloadPayslip(emp)}><Download className="w-4 h-4 mr-2" />Download Payslip</Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {selectedEmployee && <PayslipModal emp={selectedEmployee} onClose={() => setSelectedEmployee(null)} />}

      {/* Edit Salary Modal */}
      {editEmployee && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleEditSave} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Edit Salary – {editEmployee.name}</h2>
              <button type="button" onClick={() => setEditEmployee(null)} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Basic Salary', key: 'basic' },
                { label: 'HRA / Allowances', key: 'hra' },
                { label: 'Bonus', key: 'bonus' },
                { label: 'Deductions', key: 'deductions' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm[f.key]}
                    onChange={e => setEditForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              ))}
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-slate-700">Net Salary:</span>
                  <span className="text-lg font-bold text-blue-600">
                    ${(Number(editForm.basic) + Number(editForm.hra) + Number(editForm.bonus) - Number(editForm.deductions)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setEditEmployee(null)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Button>
            </div>
          </form>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Payroll Management</h1>
          <p className="text-slate-500 mt-1">Manage salaries, bonuses, and payslips</p>
        </div>
        <Button variant="primary"><Wallet className="w-4 h-4 mr-2" />Generate Payroll</Button>
      </div>

     


      {/* Payroll Table */}
      <Card className="p-0! overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">Payroll Details – July 2026</h3>
          <Button variant="secondary" size="sm" onClick={() => exportAllPayroll(employees)}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Employee', 'Department', 'Basic', 'HRA', 'Bonus', 'Deductions', 'Net Salary', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-5 py-8 text-center text-slate-400">Loading payroll data…</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={9} className="px-5 py-8 text-center text-slate-400">No payroll records found</td></tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${emp.color} flex items-center justify-center font-semibold text-xs`}>{emp.avatar}</div>
                        <div>
                          <p className="font-medium text-slate-800">{emp.name}</p>
                          <p className="text-xs text-slate-500">{emp.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{emp.dept}</td>
                    <td className="px-5 py-4 font-medium">${emp.basic.toLocaleString()}</td>
                    <td className="px-5 py-4 text-emerald-600">+${emp.hra.toLocaleString()}</td>
                    <td className="px-5 py-4 text-emerald-600">+${emp.bonus.toLocaleString()}</td>
                    <td className="px-5 py-4 text-red-500">-${emp.deductions.toLocaleString()}</td>
                    <td className="px-5 py-4 font-bold text-blue-600">${emp.net.toLocaleString()}</td>
                    <td className="px-5 py-4"><Badge variant={emp.status === 'Paid' ? 'success' : emp.status === 'Pending' ? 'warning' : 'primary'}>{emp.status}</Badge></td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <button onClick={() => setSelectedEmployee(emp)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Payslip"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => { setEditEmployee(emp); setEditForm({ basic: emp.basic, hra: emp.hra, bonus: emp.bonus, deductions: emp.deductions }); }} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit Salary"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => downloadPayslip(emp)} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Download Payslip"><Download className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Payroll;
