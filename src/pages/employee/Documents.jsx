import React, { useState, useEffect } from 'react';
import { Upload, Download, Eye, FileText, FolderOpen, RefreshCw, X, Plus } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api, getSession } from '../../utils/api';

const categoryConfig = {
  Policy: 'primary', 'Offer Letter': 'success', Appointment: 'warning',
  Payroll: 'danger', Certificate: 'default', General: 'default',
};

const defaultDocs = [
  { id: 1, name: 'Employee Handbook.pdf', type: 'PDF', category: 'Policy', size: '2.4 MB', date: '2026-01-10' },
  { id: 2, name: 'Offer Letter.pdf', type: 'PDF', category: 'Offer Letter', size: '142 KB', date: '2026-03-10' },
  { id: 3, name: 'Appointment Letter.pdf', type: 'PDF', category: 'Appointment', size: '138 KB', date: '2026-03-15' },
  { id: 4, name: 'Payslip July 2026.pdf', type: 'PDF', category: 'Payroll', size: '98 KB', date: '2026-07-01' },
];

const EmployeeDocuments = () => {
  const session = getSession();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({ name: '', category: 'General', fileData: null, fileName: '' });
  const [uploading, setUploading] = useState(false);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const data = await api.get('/employee/documents');
      const list = Array.isArray(data) ? data : (data.documents || []);
      setDocs(list.length > 0 ? list : defaultDocs);
    } catch {
      setDocs(defaultDocs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert('File too large. Max 10MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => setUploadForm(f => ({ ...f, fileData: reader.result, fileName: file.name, name: f.name || file.name }));
    reader.readAsDataURL(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.fileData || !uploadForm.name) { alert('Please select a PDF document and enter a name'); return; }
    setUploading(true);
    try {
      const res = await api.post('/employee/documents', {
        name: uploadForm.name.endsWith('.pdf') ? uploadForm.name : `${uploadForm.name}.pdf`,
        category: uploadForm.category,
        fileData: uploadForm.fileData,
        type: 'PDF',
      });
      setDocs(prev => [res || { ...uploadForm, id: Date.now(), type: 'PDF', size: '1.2 MB', date: new Date().toISOString().slice(0, 10) }, ...prev]);
      setUploadForm({ name: '', category: 'General', fileData: null, fileName: '' });
      setShowUploadModal(false);
      alert('PDF Document uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + (err.message || 'Server error'));
    } finally {
      setUploading(false);
    }
  };

  const handleViewPDF = (doc) => {
    if (doc.fileData) {
      const w = window.open();
      w.document.write(`<iframe src="${doc.fileData}" style="width:100%;height:100vh;border:none;"></iframe>`);
    } else {
      alert(`📄 PDF Document: ${doc.name}\n\nCategory: ${doc.category}\nSize: ${doc.size || 'N/A'}\nDate: ${doc.date || '2026'}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleUpload} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Upload PDF Document</h2>
              <button type="button" onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {uploadForm.fileName ? (
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-100">
                  <FileText className="w-5 h-5 text-red-500 shrink-0" />
                  <span className="text-sm text-red-700 font-medium flex-1 truncate">{uploadForm.fileName}</span>
                  <button type="button" onClick={() => setUploadForm(f => ({ ...f, fileData: null, fileName: '' }))} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 rounded-xl p-6 cursor-pointer hover:border-red-400 hover:bg-red-50/50 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400" />
                  <span className="text-sm text-slate-500">Choose PDF document (max 10MB)</span>
                  <input type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
                </label>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Document Name <span className="text-red-500">*</span></label>
                <input type="text" value={uploadForm.name} onChange={e => setUploadForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Identity Proof.pdf" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select value={uploadForm.category} onChange={e => setUploadForm(f => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                  {['Policy', 'Offer Letter', 'Appointment', 'Payroll', 'Certificate', 'General'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button variant="secondary" type="button" onClick={() => setShowUploadModal(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload PDF'}</Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My PDF Documents</h1>
          <p className="text-slate-500 mt-1">View and download all your official PDF files</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchDocs} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" onClick={() => setShowUploadModal(true)}>
            <Upload className="w-4 h-4 mr-2" />Upload PDF Document
          </Button>
        </div>
      </div>

   <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
  {docs.map((doc, idx) => {
    const fileName = (doc.name || "").toLowerCase();

    let badge = {
      label: "DOC",
      bg: "bg-blue-100",
      text: "text-blue-600",
    };

    if (fileName.endsWith(".pdf")) {
      badge = {
        label: "PDF",
        bg: "bg-red-100",
        text: "text-red-600",
      };
    } else if (
      fileName.endsWith(".png") ||
      fileName.endsWith(".jpg") ||
      fileName.endsWith(".jpeg")
    ) {
      badge = {
        label: "IMG",
        bg: "bg-purple-100",
        text: "text-purple-600",
      };
    }

    return (
      <Card
  key={doc._id || doc.id || idx}
  className="group border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all"
>
<div className="flex items-center justify-between px-3 py-2">   
{/* Left Side */}
<div className="flex items-center gap-3 flex-1 min-w-0">
  {/* File Icon */}
  <div
    className={`w-12 h-12 rounded-xl flex items-center justify-center ${badge.bg}`}
  >
    <span className={`font-bold text-sm ${badge.text}`}>
      {badge.label}
    </span>
  </div>

  {/* File Details */}
  <div className="min-w-0">
    <h3 className="text-base font-semibold text-slate-800 truncate">
      {doc.name}
    </h3>

    <p className="text-xs text-slate-400 mt-1">
      {doc.date ||
        (doc.createdAt
          ? new Date(doc.createdAt).toLocaleDateString()
          : "")}
    </p>
  </div>
</div>

    {/* Right Side Buttons */}
    <div className="flex items-center gap-2 ml-4">
      <button
        onClick={() => handleViewPDF(doc)}
        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-blue-100 hover:text-blue-600 flex items-center justify-center transition"
      >
        <Eye className="w-5 h-5" />
      </button>

      <button
        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center transition"
      >
        <Download className="w-5 h-5" />
      </button>
    </div>
  </div>
</Card>
    );
  })}
</div>
    </div>
  );
};

export default EmployeeDocuments;
