import React, { useState, useEffect } from 'react';
import { Upload, Download, Trash2, Eye, FileText, FolderOpen, Plus, RefreshCw, X } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api, getSession } from '../../utils/api';

const categoryConfig = {
  Policy: 'primary', 'Offer Letter': 'success', Appointment: 'warning',
  Payroll: 'danger', Certificate: 'default', General: 'default',
};

const fileIcons = {
  PDF: { bg: 'bg-red-50', text: 'text-red-600', label: 'PDF' },
  XLSX: { bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'XLS' },
  DOCX: { bg: 'bg-blue-50', text: 'text-blue-600', label: 'DOC' },
  PNG: { bg: 'bg-purple-50', text: 'text-purple-600', label: 'PNG' },
  JPG: { bg: 'bg-purple-50', text: 'text-purple-600', label: 'JPG' },
};

const guessType = (name) => {
  if (!name) return 'DOCX';
  const n = name.toLowerCase();
  if (n.endsWith('.pdf')) return 'PDF';
  if (n.endsWith('.png')) return 'PNG';
  if (n.endsWith('.jpg') || n.endsWith('.jpeg')) return 'JPG';
  if (n.endsWith('.xlsx') || n.endsWith('.csv')) return 'XLSX';
  return 'DOCX';
};

const Documents = () => {
  const session = getSession();
  const isManager = session?.role === 'manager' || session?.role === 'admin';
  const [category, setCategory] = useState('All');
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [viewDoc, setViewDoc] = useState(null);
  const [uploadForm, setUploadForm] = useState({ name: '', category: 'General', employee: 'All Staff', fileData: null, fileName: '' });
  const [uploading, setUploading] = useState(false);

  const categories = ['All', 'Policy', 'Offer Letter', 'Appointment', 'Payroll', 'Certificate', 'General'];
  const filtered = category === 'All' ? docs : docs.filter(d => d.category === category);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const data = await api.get('/manager/documents');
      setDocs(Array.isArray(data) ? data : (data.documents || []));
    } catch {
      setDocs([]);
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
    if (!uploadForm.fileData || !uploadForm.name) { alert('Please choose a file and enter a document name'); return; }
    setUploading(true);
    try {
      const res = await api.post('/manager/documents', {
        name: uploadForm.name,
        category: uploadForm.category,
        employee: uploadForm.employee,
        fileData: uploadForm.fileData,
        type: guessType(uploadForm.fileName),
        uploadedBy: session?.name || 'Manager',
      });
      setDocs(prev => [res.document || { ...uploadForm, id: Date.now(), date: new Date().toLocaleDateString(), size: 'N/A', type: guessType(uploadForm.fileName) }, ...prev]);
      setUploadForm({ name: '', category: 'General', employee: 'All Staff', fileData: null, fileName: '' });
      setShowUploadModal(false);
      alert('Document uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + (err.message || 'Server error'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/manager/documents/${id}`);
      setDocs(prev => prev.filter(d => (d._id || d.id) !== id));
    } catch {
      setDocs(prev => prev.filter(d => (d._id || d.id) !== id));
    }
  };

  const handleViewPDF = (doc) => {
    if (doc.fileData) {
      const w = window.open();
      w.document.write(`<iframe src="${doc.fileData}" style="width:100%;height:100vh;border:none;"></iframe>`);
    } else {
      alert(`📄 ${doc.name}\n\nCategory: ${doc.category}\nSize: ${doc.size || 'N/A'}\nUploaded by: ${doc.uploadedBy}\nFor: ${doc.employee}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleUpload} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Upload Document</h2>
              <button type="button" onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {/* File Picker */}
              {uploadForm.fileName ? (
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <FileText className="w-5 h-5 text-blue-500 shrink-0" />
                  <span className="text-sm text-blue-700 font-medium flex-1 truncate">{uploadForm.fileName}</span>
                  <button type="button" onClick={() => setUploadForm(f => ({ ...f, fileData: null, fileName: '' }))} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 rounded-xl p-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400" />
                  <span className="text-sm text-slate-500">Click to choose file (PDF/DOCX/XLSX, max 10MB)</span>
                  <input type="file" accept=".pdf,.docx,.xlsx,.csv,image/*" className="hidden" onChange={handleFileChange} />
                </label>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Document Name <span className="text-red-500">*</span></label>
                <input type="text" value={uploadForm.name} onChange={e => setUploadForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Employee Handbook 2026" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select value={uploadForm.category} onChange={e => setUploadForm(f => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                  {['Policy', 'Offer Letter', 'Appointment', 'Payroll', 'Certificate', 'General'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">For Employee / Team</label>
                <input type="text" value={uploadForm.employee} onChange={e => setUploadForm(f => ({ ...f, employee: e.target.value }))} placeholder="e.g. All Staff or John Doe" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button variant="secondary" type="button" onClick={() => setShowUploadModal(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload Document'}</Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Document Management</h1>
          <p className="text-slate-500 mt-1">Manage and access all company documents securely</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchDocs} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" onClick={() => setShowUploadModal(true)}>
            <Upload className="w-4 h-4 mr-2" />Upload Document
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Documents', value: docs.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'PDFs', value: docs.filter(d => (d.type || '').toUpperCase() === 'PDF').length, icon: FileText, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Policies', value: docs.filter(d => d.category === 'Policy').length, icon: FolderOpen, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'Payroll Docs', value: docs.filter(d => d.category === 'Payroll').length, icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(s => (
          <Card key={s.label} className="p-4! flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${s.bg}`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <div>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{loading ? '…' : s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(c => (
          <button key={c} onClick={() => setCategory(c)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === c ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{c}</button>
        ))}
      </div>

      {/* Document Grid */}
      {loading ? (
        <p className="text-center text-slate-400 py-8">Loading documents…</p>
      ) : filtered.length === 0 ? (
        <Card className="p-8! text-center"><p className="text-slate-400">No documents found. Upload your first document.</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(doc => {
            const fi = fileIcons[(doc.type || '').toUpperCase()] || fileIcons.DOCX;
            const docId = doc._id || doc.id;
            return (
              <Card key={docId} className="group hover:shadow-md transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl ${fi.bg} flex items-center justify-center shrink-0`}>
                    <span className={`text-xs font-bold ${fi.text}`}>{fi.label}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-slate-800 text-sm truncate">{doc.name}</h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant={categoryConfig[doc.category] || 'default'}>{doc.category}</Badge>
                      {doc.size && <span className="text-xs text-slate-400">{doc.size}</span>}
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">{doc.employee || 'All Staff'} • {doc.date || (doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : '')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500">By {doc.uploadedBy || 'Manager'}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleViewPDF(doc)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="View PDF"><Eye className="w-4 h-4" /></button>
                    {/* Only managers can delete */}
                    {isManager && (
                      <button onClick={() => handleDelete(docId)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Documents;
