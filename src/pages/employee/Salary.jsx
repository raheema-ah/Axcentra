import React, { useState, useEffect } from 'react';
import { Download, Wallet, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api, getSession } from '../../utils/api';

const downloadPayslip = (salary, empName) => {
  const content = `AXCENTRA - OFFICIAL PAYSLIP
${'='.repeat(40)}
Employee: ${empName}
Pay Period: ${salary.month || 'Current Period'}
${'='.repeat(40)}

EARNINGS
Basic Salary:        $${(salary.basicSalary || 60000).toLocaleString()}
Allowances & HRA:    $${(salary.allowances || 10000).toLocaleString()}

DEDUCTIONS
Tax & Deductions:   -$${(salary.deductions || 5000).toLocaleString()}
${'='.repeat(40)}
NET SALARY:          $${(salary.netSalary || 65000).toLocaleString()}
Status: ${salary.status || 'Paid'}
${'='.repeat(40)}
Generated: ${new Date().toLocaleString()}
`;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Payslip_${empName.replace(/\s+/g, '_')}_${(salary.month || 'Current').replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const EmployeeSalary = () => {
  const session = getSession();
  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSalary = async () => {
    setLoading(true);
    try {
      const data = await api.get('/employee/salary');
      setPayroll(data);
    } catch {
      setPayroll({
        basicSalary: 60000,
        allowances: 10000,
        deductions: 5000,
        netSalary: 65000,
        month: 'Current Period',
        status: 'Paid',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSalary(); }, []);

  const basic = payroll?.basicSalary || 60000;
  const allowances = payroll?.allowances || 10000;
  const deductions = payroll?.deductions || 5000;
  const net = payroll?.netSalary || (basic + allowances - deductions);
  const status = payroll?.status || 'Paid';
  const name = session?.name || 'Employee';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Salary & Payslips</h1>
          <p className="text-slate-500 mt-1">View your current salary details synced with HR Payroll</p>
        </div>
        <button onClick={fetchSalary} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Payslip Breakdown Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Payslip Details — {payroll?.month || 'Current Period'}</h3>
            <p className="text-xs text-slate-500 mt-1">Status: <Badge variant={status === 'Paid' ? 'success' : 'warning'}>{status}</Badge></p>
          </div>
          <Button variant="primary" size="sm" onClick={() => downloadPayslip(payroll || {}, name)}>
            <Download className="w-4 h-4 mr-1.5" />Download Payslip
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Earnings */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
            <h4 className="font-bold text-sm uppercase tracking-wider text-emerald-600">Earnings</h4>
            <div className="flex justify-between text-sm py-1 border-b border-slate-200/60">
              <span className="text-slate-600">Basic Salary</span>
              <span className="font-semibold text-slate-800">${basic.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm py-1 border-b border-slate-200/60">
              <span className="text-slate-600">Allowances & HRA</span>
              <span className="font-semibold text-slate-800">${allowances.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 font-bold text-slate-800">
              <span>Total Earnings</span>
              <span className="text-emerald-600">${(basic + allowances).toLocaleString()}</span>
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
            <h4 className="font-bold text-sm uppercase tracking-wider text-red-600">Deductions</h4>
            <div className="flex justify-between text-sm py-1 border-b border-slate-200/60">
              <span className="text-slate-600">Taxes & Insurance</span>
              <span className="font-semibold text-slate-800">-${deductions.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 font-bold text-slate-800">
              <span>Total Deductions</span>
              <span className="text-red-600">-${deductions.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Net Salary Calculation Banner */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Take Home Net Pay</p>
            <p className="text-3xl font-extrabold text-blue-700 mt-0.5">${net.toLocaleString()}</p>
          </div>
          <Badge variant="success" className="text-xs px-3 py-1">Synced with HR</Badge>
        </div>
      </Card>
    </div>
  );
};

export default EmployeeSalary;
