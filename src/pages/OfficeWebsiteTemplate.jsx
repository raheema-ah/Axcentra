import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Building2, ArrowRight, ShieldCheck, Users, MapPin } from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';

const OfficeWebsiteTemplate = () => {
  const { officeCode } = useParams();
  const [office, setOffice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOffice = async () => {
      try {
        const res = await fetch(`/api/offices/${officeCode}`);
        if (!res.ok) throw new Error('Office not found');
        const data = await res.json();
        setOffice(data);
      } catch (err) {
        setError(err.message);
        // Fallback for visual mock if offline
        setOffice({
          officeName: 'Office Website',
          companyName: 'Company Name',
          officeCode: officeCode || 'OFF-AX-1001',
          themeColor: '#2563eb',
          logo: '',
          address: 'Tech Park, Sector 4, Silicon Valley',
          socialLinks: { facebook: 'https://facebook.com', twitter: 'https://twitter.com', linkedin: 'https://linkedin.com', instagram: 'https://instagram.com' }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchOffice();
  }, [officeCode]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && !office) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-6">
        <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold">Office Not Found</h1>
        <p className="text-slate-400 text-sm mt-2">The office with code "{officeCode}" does not exist or has not been configured.</p>
        <Link to="/" className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-all">Back to Home</Link>
      </div>
    );
  }

  const theme = office.themeColor || '#2563eb';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-900 sticky top-0 bg-slate-950/80 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {office.logo ? (
              <img src={office.logo} alt="Logo" className="w-9 h-9 rounded-xl object-cover" />
            ) : (
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme }}>
                <Building2 className="w-5 h-5 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-extrabold text-white tracking-tight leading-none">{office.officeName}</h1>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mt-0.5">{office.companyName}</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full text-slate-300 bg-slate-900 border border-slate-800">
              {office.officeCode}
            </span>
            <Link to="/" className="hidden sm:inline-block px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all" style={{ backgroundColor: theme }}>
              Employee Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-24 overflow-hidden border-b border-slate-900">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 left-1/4 w-125 h-125 rounded-full blur-[120px] opacity-15" style={{ backgroundColor: theme }} />
        </div>

        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-400 mb-6">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme }} />
            Branded Workspace Active
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6">
            Welcome to <span style={{ color: theme }}>{office.officeName}</span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            A state-of-the-art office portal configured dynamically under {office.companyName}. Discover our systems, connect with teams, or sign in to your workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/" className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all" style={{ backgroundColor: theme }}>
              Access Employee Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#about" className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-800 text-slate-300 font-bold text-sm hover:bg-slate-900 transition-all flex items-center justify-center">
              Explore Portal
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Secure Workspace', desc: 'Secure cloud platform with JWT security.', icon: ShieldCheck },
            { title: 'Connected Workforce', desc: 'Seamless communication across all office locations.', icon: Users },
            { title: 'Customized Identity', desc: 'Tailored theme, branding, and local configurations.', icon: Building2 },
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 hover:border-slate-800 hover:bg-slate-900/60 transition-all">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: `${theme}15`, color: theme }}>
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Branding Info */}
      <section className="py-16 bg-slate-950 border-t border-slate-900">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h3 className="text-2xl font-bold text-white mb-4">Location Details</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Find us at the designated workspace address below. Managers and team leads can be contacted through official communication channels.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Office Address</p>
                  <p className="text-sm text-slate-300 mt-0.5">{office.address || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Configured Manager</p>
                  <p className="text-sm text-slate-300 mt-0.5">{office.managerName || 'Jane Doe'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
            <div>
              <h4 className="font-bold text-white text-base">Office Website Synchronization</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Branding configurations, including the company name, logo, custom color theme, and contact coordinates, are synced continuously from the AXCENTRA Super Admin dashboard database.
              </p>
            </div>
            <div className="flex gap-4 mt-6">
              {office.socialLinks?.facebook && (
                <a href={office.socialLinks.facebook} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  <FaFacebook className="w-5 h-5" />
                </a>
              )}
              {office.socialLinks?.twitter && (
                <a href={office.socialLinks.twitter} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  <FaTwitter className="w-5 h-5" />
                </a>
              )}
              {office.socialLinks?.linkedin && (
                <a href={office.socialLinks.linkedin} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  <FaLinkedin className="w-5 h-5" />
                </a>
              )}
              {office.socialLinks?.instagram && (
                <a href={office.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  <FaInstagram className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">© 2026 {office.companyName}. Powered by AXCENTRA. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-slate-400">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default OfficeWebsiteTemplate;
