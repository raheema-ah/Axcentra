import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSession } from '../utils/api';

const BrandingContext = createContext();

export const useBranding = () => useContext(BrandingContext);

export const BrandingProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('axcentra_theme') || 'light');
  const [office, setOffice] = useState({
    officeName: 'AXCENTRA',
    companyName: 'Axcentra Portal',
    themeColor: '#2563eb',
    primaryColor: '#2563eb',
    secondaryColor: '#7c3aed',
    thirdColor: '#10b981',
    fourthColor: '#f59e0b',
    logo: '',
  });

  const session = getSession();
  const officeCode = session?.officeCode || null;
  const userRole = session?.role || null;

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('axcentra_theme', nextTheme);
  };

  // Sync theme class in DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Fetch dynamic office branding details
  const fetchBranding = async () => {
    try {
      let targetCode = officeCode;
      
      // If super admin is logged in, fetch the first office branding as the default theme
      if (userRole === 'admin') {
        const officesRes = await fetch('/api/admin/offices');
        if (officesRes.ok) {
          const officesData = await officesRes.json();
          if (officesData && officesData.length > 0) {
            targetCode = officesData[0].officeCode;
          }
        }
      }

      if (targetCode) {
        const res = await fetch(`/api/offices/${targetCode}`);
        if (res.ok) {
          const data = await res.json();
          setOffice({
            officeName: data.officeName || 'AXCENTRA',
            companyName: data.companyName || 'Axcentra Portal',
            themeColor: data.primaryColor || data.themeColor || '#2563eb',
            primaryColor: data.primaryColor || data.themeColor || '#2563eb',
            secondaryColor: data.secondaryColor || '#7c3aed',
            thirdColor: data.thirdColor || '#10b981',
            fourthColor: data.fourthColor || '#f59e0b',
            logo: data.logo || '',
            officeCode: data.officeCode,
            managerName: data.managerName,
            managerPhoto: data.managerPhoto,
          });
        }
      }
    } catch (err) {
      console.warn('Failed to fetch dynamic branding:', err.message);
    }
  };

  // Run branding fetch on mount and session changes
  useEffect(() => {
    fetchBranding();
  }, [officeCode, userRole]);

  // Periodic background polling (every 10 seconds) to sync modifications in real-time
  useEffect(() => {
    const interval = setInterval(() => {
      fetchBranding();
    }, 10000);
    return () => clearInterval(interval);
  }, [officeCode, userRole]);

  // Sync Dynamic CSS Variables for dynamic colors
  useEffect(() => {
    const root = document.documentElement;
    const color = office.primaryColor || office.themeColor || '#2563eb';
    const secondary = office.secondaryColor || '#7c3aed';
    const third = office.thirdColor || '#10b981';
    const fourth = office.fourthColor || '#f59e0b';
    
    // Set variables
    root.style.setProperty('--primary-color', color);
    root.style.setProperty('--secondary-color', secondary);
    root.style.setProperty('--third-color', third);
    root.style.setProperty('--fourth-color', fourth);
    
    // Create hover state (slightly darker shade)
    root.style.setProperty('--primary-color-hover', `${color}e6`);
    
    // Create dark state (darker shade for contrast)
    root.style.setProperty('--primary-color-dark', `${color}cc`);
    
    // Create active tint light bg transparent state (e.g. equivalent of bg-blue-50)
    root.style.setProperty('--primary-light', `${color}15`);
  }, [office.primaryColor, office.themeColor, office.secondaryColor, office.thirdColor, office.fourthColor]);

  return (
    <BrandingContext.Provider value={{ theme, toggleTheme, office, refreshBranding: fetchBranding }}>
      {children}
    </BrandingContext.Provider>
  );
};
