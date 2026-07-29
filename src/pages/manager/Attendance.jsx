import React, { useState, useEffect } from "react";
import {
  Download,
  Clock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Search,
  Calendar,
  UserCheck,
  UserX,
} from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { downloadAsPDF } from "../../utils/pdf";
import { api } from "../../utils/api";

const COLOR_LIST = [
  "bg-pink-100 text-pink-600",
  "bg-blue-100 text-blue-600",
  "bg-violet-100 text-violet-600",
  "bg-amber-100 text-amber-600",
  "bg-emerald-100 text-emerald-600",
  "bg-cyan-100 text-cyan-600",
  "bg-rose-100 text-rose-600",
];

const makeAvatar = (name) =>
  (name || "E")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const statusColors = {
  Present: "success",
  Absent: "danger",
};

const Attendance = () => {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState(null);

  const todayStr = new Date().toISOString().split("T")[0];
  const monthName = new Date().toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, attRes] = await Promise.allSettled([
        api.get("/manager/employees"),
        api.get("/manager/attendance"),
      ]);

      if (empRes.status === "fulfilled") {
        const empList = Array.isArray(empRes.value)
          ? empRes.value
          : empRes.value?.employees || [];
        setEmployees(empList);
      }

      if (attRes.status === "fulfilled") {
        const attList = Array.isArray(attRes.value)
          ? attRes.value
          : attRes.value?.records || [];
        const enriched = attList.map((r, i) => ({
          ...r,
          id: r._id || r.id || `REC-${i}`,
          name: r.employeeName || r.name || "Employee",
          dept: r.department || r.dept || "Staff",
          checkIn: r.checkIn || (r.status === "Absent" ? "--" : "09:00 AM"),
          checkOut: r.checkOut || "--",
          status: r.status || "Present",
          date: r.date || todayStr,
          avatar: makeAvatar(r.employeeName || r.name),
          color: COLOR_LIST[i % COLOR_LIST.length],
        }));
        setRecords(enriched);
      }
    } catch (err) {
      console.error("Failed to load attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Mark Present / Absent
  const handleMarkStatus = async (emp, targetStatus) => {
    const empId = emp._id || emp.id || emp.employeeId;
    setMarkingId(`${empId}-${targetStatus}`);
    try {
      await api.post("/manager/attendance/mark", {
        employeeId: empId,
        employeeName: emp.name || emp.employeeName,
        status: targetStatus,
        department: emp.department || emp.dept || "General",
        date: todayStr,
      });

      await fetchData();
    } catch (err) {
      alert("Failed to mark attendance: " + (err.message || "Server error"));
    } finally {
      setMarkingId(null);
    }
  };

  const handleExportPDF = () => {
    const metaHtml = `
      <div class="meta-item">
        <span class="meta-label">Report Name</span>
        <span class="meta-value">Daily Attendance Report</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Report Period</span>
        <span class="meta-value">${monthName}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Total Records</span>
        <span class="meta-value">${records.length} Records</span>
      </div>
    `;

    const tableRows = records
      .map(
        (r) => `
      <tr>
        <td><strong>${r.name}</strong><br/><span style="font-size:11px;color:#64748b;">${r.dept}</span></td>
        <td style="font-family:monospace;">${r.date}</td>
        <td>${r.checkIn}</td>
        <td><span class="badge ${
          r.status === "Present" ? "badge-success" : "badge-danger"
        }">${r.status}</span></td>
      </tr>
    `,
      )
      .join("");

    const contentHtml = `
      <div class="section-title">Attendance History Logs</div>
      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;

    downloadAsPDF("Attendance Report", metaHtml, contentHtml);
  };

  // Find today's marked status for an employee
  const getTodayStatus = (empId) => {
    const match = records.find(
      (r) =>
        (r.employeeId === empId || r.employeeId === empId?.toString()) &&
        r.date === todayStr,
    );
    return match ? match.status : null;
  };

  const filteredRecords =
    filter === "All"
      ? records
      : records.filter((r) => r.status.toLowerCase() === filter.toLowerCase());

  const searchedEmployees = employees.filter(
    (e) =>
      (e.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (e.department || "").toLowerCase().includes(search.toLowerCase()) ||
      (e.employeeId || "").toLowerCase().includes(search.toLowerCase()),
  );

  const presentCount = records.filter(
    (r) => r.date === todayStr && r.status === "Present",
  ).length;
  const absentCount = records.filter(
    (r) => r.date === todayStr && r.status === "Absent",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Attendance Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Mark daily employee attendance and view historical records in
            MongoDB.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={fetchData}
            className="flex items-center gap-1.5 text-xs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />{" "}
            Refresh
          </Button>
          <Button
            variant="secondary"
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 text-xs"
          >
            <Download className="w-4 h-4" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Today's Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-800/40">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
            Present Today
          </p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-2">
            {presentCount}
          </p>
        </Card>
        <Card className="p-4 bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-800/40">
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
            Absent Today
          </p>
          <p className="text-3xl font-bold text-rose-800 dark:text-rose-300 mt-2">
            {absentCount}
          </p>
        </Card>
        <Card className="p-4 bg-blue-50 border-blue-100 dark:bg-blue-950/20 dark:border-blue-800/40">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
            Total Staff
          </p>
          <p className="text-3xl font-bold text-blue-800 dark:text-blue-300 mt-2">
            {employees.length}
          </p>
        </Card>
        <Card className="p-4 bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Records
          </p>
          <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">
            {records.length}
          </p>
        </Card>
      </div>

      {/* ATTENDANCE HISTORY TABLE SECTION */}
      <Card className="p-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-base">
              Attendance History
            </h3>
            <p className="text-xs text-slate-500">
              Historical daily attendance logs stored permanently in MongoDB
            </p>
          </div>
          <div className="flex items-center gap-2">
            {["All", "Present", "Absent"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700 text-xs font-semibold text-slate-500 uppercase">
                <th className="px-6 py-3.5">Employee</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Check In Time</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-8 text-xs text-slate-400"
                  >
                    No attendance logs found in MongoDB.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r, idx) => (
                  <tr
                    key={r.id || idx}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full ${r.color} flex items-center justify-center font-bold text-xs`}
                        >
                          {r.avatar}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white text-xs">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{r.dept}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300 font-mono">
                      {r.date}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-blue-500" />
                        {r.checkIn}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusColors[r.status] || "default"}>
                        {r.status}
                      </Badge>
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

export default Attendance;
