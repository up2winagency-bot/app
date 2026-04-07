"use client";

import React, { useState, useEffect } from 'react';
import { Lora, Courier_Prime, Great_Vibes } from 'next/font/google';
import { 
  Download, Zap, Target, Calendar, DollarSign, ShoppingCart, 
  PieChart, Sparkles, Edit3, Globe, Mail, Shirt, Layers, 
  Search, ShieldAlert, TrendingUp, ChevronRight, LayoutGrid, CheckCircle2, XCircle,
  Eye, MousePointer2, BarChart3, Clock, Flame, AlertCircle, Settings, Quote
} from 'lucide-react';

const lora = Lora({ subsets: ["latin"], weight: ["400", "700"] });
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400"] });
const accent = Great_Vibes({ subsets: ["latin"], weight: ["400"] });

type Period = '3D' | '7D' | '15D' | '1M' | '1Y';
type Tab = 'GLOBAL' | 'SOCIAL_ADS' | 'GOOGLE_ADS' | 'EMAIL' | 'INVENTORY' | 'CONNECTIONS';

const editableStyles = "hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#ED6C2E]/40 rounded px-1 transition-all cursor-text focus:outline focus:outline-2 focus:outline-[#ED6C2E] focus:bg-[var(--color-agency-card)] focus:shadow-2xl print:outline-none print:bg-transparent";

export default function CommandCenter() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('GLOBAL');
  const [brandName, setBrandName] = useState("Pachanga Club");
  const [period, setPeriod] = useState<Period>('7D');
  const [dateRange, setDateRange] = useState({ start: "2026-03-01", end: "2026-03-07" });
  
  // --- SISTEMA DE BÓVEDA DE MARCAS (Socio Edition) ---
  const [creds, setCreds] = useState({
    shopify: { shop: '', token: '' },
    meta: { adAccountId: '', token: '' },
    google: { customerId: '', developerToken: '' },
    tiktok: { advertiserId: '', token: '' },
    pinterest: { token: '' }
  });
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [metaAccounts, setMetaAccounts] = useState<any[]>([]);
  const [isFetchingAccounts, setIsFetchingAccounts] = useState(false);
  const [googleAccounts, setGoogleAccounts] = useState<any[]>([]);
  const [isFetchingGoogle, setIsFetchingGoogle] = useState(false);
  
  const [realMetrics, setRealMetrics] = useState<any>({
    global: { revenue: 0, roas: 0, cpa: 0, customers: 0 },
    shopify: { revenue: 0, orders: 0, aov: 0, returningRate: 0 },
    meta: { spend: 0, roas: 0, clicks: 0, impressions: 0 },
    google: { spend: 0, roas: 0, revenue: 0, conversions: 0 }
  });

  // --- LOGICA DE SINCRONIZACIÓN ---
  const fetchMetaAccounts = async () => {
    if (!creds.meta.token) return alert("Introduce el System User Token.");
    setIsFetchingAccounts(true);
    try {
        const resp = await fetch(`/api/meta/accounts?token=${creds.meta.token}`);
        const data = await resp.json();
        if (data.success) setMetaAccounts(data.accounts);
        else alert("Error Meta: " + data.error);
    } catch (err) { console.error(err); }
    finally { setIsFetchingAccounts(false); }
  };

  const fetchGoogleAccounts = async () => {
    setIsFetchingGoogle(true);
    try {
        const resp = await fetch(`/api/google/accounts?brand=${brandName}`);
        const data = await resp.json();
        if (data.success) setGoogleAccounts(data.accounts);
        else alert("Error Google: " + data.error);
    } catch (err) { console.error(err); }
    finally { setIsFetchingGoogle(false); }
  };

  const syncShopify = async () => {
    if (!creds.shopify.shop || !creds.shopify.token) return alert("Faltan datos de Shopify.");
    setIsSyncing(true);
    try {
        const resp = await fetch(`/api/shopify?shop=${creds.shopify.shop}&token=${creds.shopify.token}&startDate=${dateRange.start}&endDate=${dateRange.end}`);
        const data = await resp.json();
        if (data.success) {
            setRealMetrics((prev: any) => ({ ...prev, shopify: data.metrics }));
            return data.metrics;
        } else {
            alert("Error de validación Shopify: " + (data.error || "Desconocido"));
        }
    } catch (err) { console.error(err); }
    finally { setIsSyncing(false); }
    return null;
  };

  const syncMeta = async () => {
    if (!creds.meta.adAccountId || !creds.meta.token) return null;
    try {
      const resp = await fetch(`/api/meta/metrics?adAccountId=${creds.meta.adAccountId}&token=${creds.meta.token}&startDate=${dateRange.start}&endDate=${dateRange.end}`);
      const data = await resp.json();
      if (data.success) {
        setRealMetrics((prev: any) => ({ ...prev, meta: data.metrics }));
        return data.metrics;
      }
    } catch (err) { console.error(err); }
    return null;
  };

  const syncGoogle = async () => {
    if (!creds.google.customerId || !creds.google.developerToken) return null;
    try {
      const resp = await fetch(`/api/google/metrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: creds.google.customerId,
          developerToken: creds.google.developerToken,
          token: "DEMO_TOKEN", // En producción esto vendría de OAuth
          startDate: dateRange.start,
          endDate: dateRange.end
        })
      });
      const data = await resp.json();
      if (data.success) {
        setRealMetrics((prev: any) => ({ ...prev, google: data.metrics }));
        return data.metrics;
      }
    } catch (err) { console.error(err); }
    return null;
  };

  const syncIntelligence = async () => {
    setIsSyncing(true);
    const [s, m, g] = await Promise.all([syncShopify(), syncMeta(), syncGoogle()]);
    
    // Calcular métricas globales consolidadas (Blended)
    if (s || m || g) {
      const totalRev = parseFloat(s?.totalRevenue || 0) + parseFloat(g?.revenue || 0);
      const totalSpend = parseFloat(m?.spend || 0) + parseFloat(g?.spend || 0);
      const blendedRoas = totalSpend > 0 ? (totalRev / totalSpend).toFixed(2) : 0;
      
      setRealMetrics((prev: any) => ({
        ...prev,
        global: {
          revenue: totalRev.toFixed(0),
          roas: blendedRoas,
          spend: totalSpend.toFixed(0),
          orders: s?.totalOrders || 0
        }
      }));
    }
    setIsSyncing(false);
  };

  const saveBrandVault = () => {
    const savedVault = localStorage.getItem('desmarq_agency_vault') || '{}';
    const vault = JSON.parse(savedVault);
    vault[brandName] = creds;
    localStorage.setItem('desmarq_agency_vault', JSON.stringify(vault));
    alert(`Bóveda de ${brandName} guardada.`);
  };

  // Cargar Bóveda al cambiar de Marca
  useEffect(() => {
    const savedVault = localStorage.getItem('desmarq_agency_vault');
    if (savedVault) {
      const parsed = JSON.parse(savedVault);
      if (parsed[brandName]) setCreds(parsed[brandName]);
    }
  }, [brandName]);

  const handlePrint = () => {
    window.print();
  };

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[var(--color-agency-bg)] flex items-center justify-center p-6 radial-gradient-setup overflow-hidden">
        <div className="max-w-xl w-full bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-16 rounded-[4rem] shadow-2xl relative">
          <div className="absolute top-0 right-0 p-10 bg-[#ED6C2E]/5 rounded-bl-full pointer-events-none" />
          <div className="space-y-12 text-center relative">
             <div className="inline-block p-6 bg-[var(--color-brand-vino)] rounded-3xl border border-[var(--color-agency-border)] animate-pulse">
                <Zap size={48} className="text-[#ED6C2E] fill-[#ED6C2E]"/>
             </div>
             <div className="space-y-4">
               <h1 className={`${lora.className} text-5xl font-black italic text-[#E9EBC3]`}>Command <span className={`${accent.className} text-7xl lowercase tracking-normal`}>Center</span></h1>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#A0C9E0]/40">Agency Strategic Intelligence v4.3</p>
             </div>
             <div className="space-y-6">
                <div className="space-y-2 text-left">
                   <label className="text-[9px] font-black uppercase tracking-widest text-[#ED6C2E]/60 ml-4">Nombre de la Marca Socio</label>
                   <input 
                      type="text" 
                      placeholder="Ej: Pachanga Club" 
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full bg-[var(--color-agency-bg)] border-2 border-[var(--color-agency-border)] text-[#E9EBC3] p-5 rounded-2xl focus:outline-none focus:border-[#ED6C2E] transition-all font-bold text-lg shadow-inner"
                   />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-[var(--color-agency-bg)] p-6 rounded-2xl border border-[var(--color-agency-border)]/50 text-center">
                      <span className="text-[8px] font-black uppercase text-[#A0C9E0]/40 block mb-1">Status</span>
                      <span className="text-xs font-black text-emerald-400">READY</span>
                   </div>
                   <div className="bg-[var(--color-agency-bg)] p-6 rounded-2xl border border-[var(--color-agency-border)]/50 text-center">
                      <span className="text-[8px] font-black uppercase text-[#A0C9E0]/40 block mb-1">Region</span>
                      <span className="text-xs font-black text-[#E9EBC3]">EU/MAD</span>
                   </div>
                </div>
             </div>
             <button 
               onClick={() => setIsConfigured(true)}
               className="w-full py-6 bg-[#E9EBC3] hover:bg-white text-[#511020] rounded-[2rem] font-black uppercase tracking-[0.3em] text-sm transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-4 group"
             >
               Acceder al Sistema <ChevronRight className="group-hover:translate-x-2 transition-transform"/>
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-agency-bg)] text-[#E9EBC3] p-10 selection:bg-[#ED6C2E]/30 pb-32">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* HEADER SISTEMA */}
        <header className="flex flex-col md:flex-row justify-between items-end gap-8 bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-12 rounded-[4rem] shadow-2xl relative overflow-hidden print:hidden">
           <div className="absolute top-0 right-0 p-24 bg-[#A0C9E0]/5 rounded-bl-full pointer-events-none" />
           <div className="space-y-6 relative">
              <div className="flex items-center gap-4 group">
                 <div className="p-3 bg-[var(--color-brand-vino)] rounded-2xl border border-[var(--color-agency-border)] group-hover:scale-110 transition-transform">
                    <Target className="text-[#ED6C2E]"/>
                 </div>
                 <h2 className={`${lora.className} text-4xl font-bold italic tracking-tight`}>{brandName} <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A0C9E0]/30 align-middle ml-4">Strategic Dashboard</span></h2>
              </div>
              <div className="flex flex-wrap gap-4">
                {(['GLOBAL', 'SOCIAL_ADS', 'GOOGLE_ADS', 'EMAIL', 'INVENTORY', 'CONNECTIONS'] as Tab[]).map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex items-center gap-2 px-7 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap active:scale-95 ${
                      activeTab === tab 
                      ? 'bg-[#ED6C2E] text-[#3D0C18] shadow-lg shadow-[#ED6C2E]/20' 
                      : 'bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-[#E9EBC3]/50 hover:text-[#E9EBC3]'
                    }`}
                  >
                    {tab === 'GLOBAL' && <LayoutGrid size={14}/>}
                    {tab === 'SOCIAL_ADS' && <PieChart size={14}/>}
                    {tab === 'GOOGLE_ADS' && <Search size={14}/>}
                    {tab === 'EMAIL' && <Mail size={14}/>}
                    {tab === 'INVENTORY' && <Shirt size={14}/>}
                    {tab === 'CONNECTIONS' && <Settings size={14}/>}
                    {tab.replace('_', ' ')}
                  </button>
                ))}
              </div>
           </div>
           
           <div className="flex gap-4 relative">
              <div className="flex items-center gap-2 bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] px-6 py-4 rounded-[1.5rem]">
                 <Calendar className="text-[#A0C9E0]" size={16}/>
                 <input 
                    type="date" 
                    value={dateRange.start}
                    onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                    className="bg-transparent text-[10px] font-black uppercase focus:outline-none"
                 />
                 <span className="text-[#A0C9E0]/20">—</span>
                 <input 
                    type="date" 
                    value={dateRange.end}
                    onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                    className="bg-transparent text-[10px] font-black uppercase focus:outline-none"
                 />
              </div>
              <button 
                onClick={syncIntelligence}
                disabled={isSyncing}
                className={`px-10 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl flex items-center gap-3 transition-all active:scale-95 ${isSyncing ? 'bg-[#ED6C2E]/20 text-[#ED6C2E] animate-pulse' : 'bg-[#ED6C2E] text-[#3D0C18]'}`}
              >
                <Zap size={16} className={isSyncing ? "animate-spin" : ""}/> {isSyncing ? "Sincronizando..." : "Sincronizar Inteligencia"}
              </button>
              <button 
                onClick={handlePrint}
                className="px-10 py-4 bg-[#E9EBC3] hover:bg-white text-[#511020] rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl flex items-center gap-3 transition-all active:scale-95"
              >
                <Download size={16}/> Exportar PDF
              </button>
           </div>
        </header>

        <div id="printable-report" className="space-y-16">
          
          {/* TAB 1: GLOBAL OVERVIEW */}
          {activeTab === 'GLOBAL' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom duration-500">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    { label: 'Ingresos Totales', val: realMetrics.global.revenue > 0 ? `€${realMetrics.global.revenue}` : '€182.4k', trend: '+12%', icon: <DollarSign/>, color: '#ED6C2E' },
                    { label: 'ROAS Blended', val: realMetrics.global.roas > 0 ? `${realMetrics.global.roas}x` : '4.2x', trend: '+0.5', icon: <Zap/>, color: '#E9EBC3' },
                    { label: 'Inversión Ad Ads', val: realMetrics.global.spend > 0 ? `€${realMetrics.global.spend}` : '€42.1k', trend: '-8%', icon: <Target/>, color: '#A0C9E0' },
                    { label: 'Pedidos Totales', val: realMetrics.global.orders > 0 ? realMetrics.global.orders : '1,482', trend: '+15%', icon: <TrendingUp/>, color: '#ED6C2E' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-10 rounded-[3rem] shadow-xl group hover:border-[#ED6C2E]/40 transition-all">
                       <div className="flex justify-between items-start mb-6">
                          <div className="p-4 bg-[var(--color-agency-bg)] rounded-2xl border border-[var(--color-agency-border)]/50" style={{ color: stat.color }}>{stat.icon}</div>
                          <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full">{stat.trend}</span>
                       </div>
                       <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A0C9E0]/40 mb-2">{stat.label}</h3>
                       <p className={`${courier.className} text-4xl font-black text-[#E9EBC3]`}>{stat.val}</p>
                    </div>
                  ))}
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-12 rounded-[4rem] min-h-[400px] relative overflow-hidden">
                     <h3 className={`${lora.className} text-3xl font-bold mb-10`}>Escalado de Facturación</h3>
                     <div className="flex items-end justify-between h-48 gap-4 pt-10">
                        {[40, 65, 45, 90, 75, 100, 85].map((h, i) => (
                          <div key={i} className="flex-1 bg-gradient-to-t from-[#ED6C2E]/20 to-[#ED6C2E] rounded-t-xl transition-all hover:opacity-80" style={{ height: `${h}%` }} />
                        ))}
                     </div>
                     <div className="flex justify-between mt-6 text-[8px] font-black uppercase text-[#A0C9E0]/40 tracking-widest px-2">
                        <span>Lun</span><span>Mar</span><span>Mie</span><span>Jue</span><span>Vie</span><span>Sab</span><span>Dom</span>
                     </div>
                  </div>
                  <div className="bg-[#511020] p-12 rounded-[4rem] flex flex-col justify-between shadow-2xl relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-24 bg-white/5 rounded-bl-full group-hover:scale-110 transition-transform" />
                     <Quote className="text-[#ED6C2E] opacity-20" size={64}/>
                     <div className="space-y-6 relative">
                        <h4 className={`${lora.className} text-3xl font-bold leading-tight`}>"El control de los datos es la base del desmarque."</h4>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#E9EBC3]/40">Brand Identity Manual // Pilar 01</p>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* TAB 2: SOCIAL ADS */}
          {activeTab === 'SOCIAL_ADS' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-right duration-500">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {[
                    { name: "Creativo_Viral_01", roas: "5.2x", spend: "€1.2k", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=300&h=400" },
                    { name: "UGC_Testimonial", roas: "3.8x", spend: "€2.4k", img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=300" },
                    { name: "Lookbook_Linen", roas: "6.1x", spend: "€840", img: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=300" },
                  ].map((ad, i) => (
                    <div key={i} className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] rounded-[3rem] overflow-hidden group shadow-2xl">
                       <div className="aspect-[4/5] bg-neutral-900 overflow-hidden">
                          <img src={ad.img} alt={ad.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"/>
                       </div>
                       <div className="p-8 space-y-4">
                          <div className="flex justify-between items-center text-xs font-black uppercase">
                             <span>{ad.name}</span>
                             <span className="text-[#ED6C2E]">{ad.roas}</span>
                          </div>
                          <div className="text-[10px] font-bold text-[#A0C9E0]/40 uppercase tracking-widest">Gasto: {ad.spend}</div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* TAB 3: GOOGLE ADS */}
          {activeTab === 'GOOGLE_ADS' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-left duration-500">
               <div className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-12 rounded-[4rem] shadow-2xl">
                  <div className="flex justify-between items-center mb-10">
                     <h3 className={`${lora.className} text-3xl font-bold`}>Rendimiento de Búsqueda</h3>
                     <div className="text-right">
                        <span className="text-[10px] font-black uppercase text-[#A0C9E0]/40">Gasto Total Periodo</span>
                        <p className={`${courier.className} text-2xl font-black text-[#ED6C2E]`}>€{realMetrics.google.spend || '2,120'}</p>
                     </div>
                  </div>
                  <div className="space-y-6">
                     {[
                       { cat: 'Google Search / PMAX', spend: `€${realMetrics.google.spend || '2,120'}`, rev: `€${realMetrics.google.revenue || '6,420'}`, roas: `${realMetrics.google.roas || '3.0'}x` },
                       { cat: 'Defensa de Marca (Mock)', spend: '€420', rev: '€2,840', roas: '6.7x' },
                       { cat: 'Genérica Vestidos (Mock)', spend: '€840', rev: '€1,210', roas: '1.4x' },
                     ].map((row, i) => (
                       <div key={i} className="grid grid-cols-4 bg-[var(--color-agency-bg)]/60 p-8 rounded-[2.5rem] items-center border border-[var(--color-agency-border)]/30">
                          <p className="text-sm font-black uppercase text-[#E9EBC3]">{row.cat}</p>
                          <div className="text-center text-sm font-bold opacity-60">{row.spend}</div>
                          <div className="text-center text-sm font-black text-[#E9EBC3]">{row.rev}</div>
                          <div className="text-right text-lg font-black text-[#ED6C2E]">{row.roas}</div>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          )}

          {/* TAB 6: CONNECTIONS (The Brain) */}
          {activeTab === 'CONNECTIONS' && (
            <div className="space-y-12 animate-in slide-in-from-bottom duration-500">
               <div className="text-center space-y-4 max-w-2xl mx-auto">
                  <h2 className={`${lora.className} text-4xl font-bold`}>Socio Connect Hub</h2>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A0C9E0]/40 leading-relaxed">
                     Configura las credenciales de <span className="text-[#ED6C2E] font-black">{brandName}</span> para automatizar la sincronización de datos multicanal.
                  </p>
                  <button 
                    onClick={saveBrandVault}
                    className="mt-4 px-10 py-4 bg-[#ED6C2E] text-[#3D0C18] text-[10px] font-black uppercase tracking-widest rounded-full hover:scale-105 transition-all"
                  >
                    Guardar Configuración en Bóveda
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* SHOPIFY CARD */}
                  <div className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-10 rounded-[3rem] shadow-xl relative group">
                     <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-[var(--color-agency-bg)] rounded-2xl border border-[var(--color-agency-border)]/50"><ShoppingCart className="text-[#ED6C2E]"/></div>
                        <span className={`text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${creds.shopify.token ? "text-emerald-400 border-emerald-400/20" : "text-[#ED6C2E] border-[#ED6C2E]/20"}`}>
                           {creds.shopify.token ? "Linked" : "Disconnected"}
                        </span>
                     </div>
                     <h3 className="text-lg font-black uppercase tracking-widest text-[#E9EBC3] mb-6">Shopify Partner Access</h3>
                     <div className="space-y-4">
                        <input 
                           type="text" 
                           placeholder="Store URL (example.myshopify.com)" 
                           value={creds.shopify.shop}
                           onChange={(e) => setCreds({...creds, shopify: {...creds.shopify, shop: e.target.value}})}
                           className="w-full bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-xs text-[#E9EBC3] p-4 rounded-xl focus:border-[#ED6C2E] outline-none"
                        />
                        <input 
                           type="password" 
                           placeholder="Access Token (shpat_...)" 
                           value={creds.shopify.token}
                           onChange={(e) => setCreds({...creds, shopify: {...creds.shopify, token: e.target.value}})}
                           className="w-full bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-xs text-[#E9EBC3] p-4 rounded-xl focus:border-[#ED6C2E] outline-none"
                        />
                        <button onClick={syncShopify} disabled={isSyncing} className="w-full py-4 bg-[var(--color-agency-bg)] border border-[#ED6C2E]/30 rounded-xl text-[10px] font-black uppercase text-[#ED6C2E] hover:bg-[#ED6C2E] hover:text-[#3D0C18] transition-all">
                           {isSyncing ? "Sincronizando..." : "Verificar Tienda"}
                        </button>
                     </div>
                  </div>

                  {/* META ADS CARD */}
                  <div className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-10 rounded-[3rem] shadow-xl relative group">
                     <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-[var(--color-agency-bg)] rounded-2xl border border-[var(--color-agency-border)]/50"><Layers className="text-[#A0C9E0]"/></div>
                        <span className="text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#A0C9E0]/20 text-[#A0C9E0]">Meta Ads</span>
                     </div>
                     <h3 className="text-lg font-black uppercase tracking-widest text-[#E9EBC3] mb-6">Meta System User</h3>
                     <div className="space-y-4">
                        <input 
                           type="password" 
                           placeholder="System User Access Token" 
                           value={creds.meta.token}
                           onChange={(e) => setCreds({...creds, meta: {...creds.meta, token: e.target.value}})}
                           className="w-full bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-xs text-[#E9EBC3] p-4 rounded-xl focus:border-[#A0C9E0] outline-none"
                        />
                        {metaAccounts.length > 0 && (
                          <select 
                            value={creds.meta.adAccountId}
                            onChange={(e) => setCreds({...creds, meta: {...creds.meta, adAccountId: e.target.value}})}
                            className="w-full bg-[var(--color-agency-bg)] border border-emerald-400/30 text-xs text-[#E9EBC3] p-4 rounded-xl"
                          >
                             <option value="">Selecciona Cuenta</option>
                             {metaAccounts.map(acc => <option key={acc.id} value={acc.account_id}>{acc.name}</option>)}
                          </select>
                        )}
                        <button onClick={fetchMetaAccounts} className="w-full py-4 bg-[var(--color-agency-bg)] border border-[#A0C9E0]/30 rounded-xl text-[10px] font-black uppercase text-[#A0C9E0] hover:bg-[#A0C9E0] hover:text-[#140408] transition-all">
                           {isFetchingAccounts ? "Consultando..." : "Listar Cuentas Meta"}
                        </button>
                     </div>
                  </div>

                  {/* TIKTOK ADS */}
                  <div className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-10 rounded-[3rem] shadow-xl relative group">
                     <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-[var(--color-agency-bg)] rounded-2xl border border-[var(--color-agency-border)]/50"><Globe className="text-[#00F2EA]"/></div>
                        <span className="text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#00F2EA]/20 text-[#00F2EA]">TikTok Ads</span>
                     </div>
                     <h3 className="text-lg font-black uppercase tracking-widest text-[#E9EBC3] mb-6">TikTok Advertiser</h3>
                     <div className="space-y-4">
                        <input 
                           type="password" 
                           placeholder="TikTok API Access Token" 
                           value={creds.tiktok.token}
                           onChange={(e) => setCreds({...creds, tiktok: {...creds.tiktok, token: e.target.value}})}
                           className="w-full bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-xs text-[#E9EBC3] p-4 rounded-xl focus:border-[#00F2EA] outline-none"
                        />
                        <button className="w-full py-4 bg-[var(--color-agency-bg)] border border-[#00F2EA]/30 rounded-xl text-[10px] font-black uppercase text-[#00F2EA] hover:bg-[#00F2EA] hover:text-black transition-all">
                           Conectar TikTok
                        </button>
                     </div>
                  </div>

                  {/* PINTEREST ADS */}
                  <div className="bg-[var(--color-agency-card)] border-2 border-[var(--color-agency-border)] p-10 rounded-[3rem] shadow-xl relative group">
                     <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-[var(--color-agency-bg)] rounded-2xl border border-[var(--color-agency-border)]/50"><Shirt className="text-[#E60023]"/></div>
                        <span className="text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#E60023]/20 text-[#E60023]">Pinterest Ads</span>
                     </div>
                     <h3 className="text-lg font-black uppercase tracking-widest text-[#E9EBC3] mb-6">Pinterest Socio</h3>
                     <div className="space-y-4">
                        <input 
                           type="password" 
                           placeholder="Pinterest Refresh Token" 
                           value={creds.pinterest.token}
                           onChange={(e) => setCreds({...creds, pinterest: {token: e.target.value}})}
                           className="w-full bg-[var(--color-agency-bg)] border border-[var(--color-agency-border)] text-xs text-[#E9EBC3] p-4 rounded-xl focus:border-[#E60023] outline-none"
                        />
                        <button className="w-full py-4 bg-[var(--color-agency-bg)] border border-[#E60023]/30 rounded-xl text-[10px] font-black uppercase text-[#E60023] hover:bg-[#E60023] hover:text-white transition-all">
                           Conectar Pinterest
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* BITÁCORA Y ESTRATEGIA (Paso Final) */}
          <div className="bg-[var(--color-brand-mandarina-muted)] border-2 border-[#ED6C2E]/30 p-16 rounded-[4rem] text-[#E9EBC3] space-y-12 shadow-2xl relative overflow-hidden print:bg-gray-100 print:text-black">
             <div className="absolute top-0 right-0 p-32 bg-[#ED6C2E]/5 rounded-bl-full pointer-events-none opacity-40 shadow-inner" />
             <div className="space-y-6 relative">
                <div className="flex items-center gap-4 border-b-2 border-[#ED6C2E]/20 pb-8">
                   <Zap size={48} className="fill-[#ED6C2E] text-[#ED6C2E]" />
                   <h3 className={`${lora.className} text-6xl font-black italic`}>Estrategia de <span className={`${accent.className} text-8xl lowercase tracking-normal text-[#ED6C2E]`}>Desmarque</span></h3>
                </div>
                <div 
                  contentEditable suppressContentEditableWarning
                  className={`text-2xl font-bold leading-relaxed uppercase tracking-tight ${editableStyles} min-h-[120px] pt-4`}
                >
                   En base a los resultados de este periodo, el foco principal es el <span className={`${accent.className} text-5xl lowercase tracking-normal text-[#ED6C2E] mx-2`}>Escalado multicanal</span>. Debemos transferir budget de las campañas de Search genéricas a PMAX Shopping (Google) y a los creativos de TikTok que están bajando el CPA Blended. <span className={`${accent.className} text-5xl lowercase tracking-normal text-[#ED6C2E]`}>Estrategia antes que táctica. Siempre.</span>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative">
                <div className="bg-[var(--color-agency-bg)]/80 p-12 rounded-[3.5rem] border border-[var(--color-agency-border)] shadow-xl backdrop-blur-sm">
                   <h4 className="text-[12px] font-black uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                      <Edit3 size={16} className="text-[#ED6C2E]"/> Bitácora de Agencia
                   </h4>
                   <div contentEditable suppressContentEditableWarning className={`text-sm font-bold uppercase leading-relaxed ${editableStyles} min-h-[100px]`}>
                      - Optimización de audiencias LAL 1% Pinterest.<br/>
                      - Revisión de márgenes en Shopify para el nuevo Drop.<br/>
                      - Escalado de budget en TikTok Ads (+20%).
                   </div>
                </div>
                <div className="bg-[var(--color-brand-vino)] text-[#E9EBC3] p-12 rounded-[3.5rem] border border-[var(--color-agency-border)] shadow-2xl flex flex-col justify-center">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.3em] mb-4 text-[#A0C9E0]/40">Inversión Gestionada</h4>
                   <div className={`${courier.className} text-6xl font-black text-[#ED6C2E]`}>€14,821</div>
                   <p className="text-[10px] font-bold uppercase text-[#A0C9E0]/30 mt-6 flex items-center gap-2">
                      <CheckCircle2 size={14}/> Verificado por Desmarq Ad Intelligence
                   </p>
                </div>
             </div>
          </div>

        </div>

        {/* FOOTER */}
        <footer className="flex flex-col md:flex-row justify-between items-center opacity-40 pt-10 border-t border-[var(--color-agency-border)] gap-6 print:hidden">
           <span className={`${courier.className} text-[10px] font-black uppercase tracking-widest`}>© Desmarq Ad Intelligence // Agency Command Center 2026</span>
           <div className="flex gap-8">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] border border-[var(--color-agency-border)] px-5 py-2 rounded-full">Secure Auth: DESMARQ-X</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] border border-[var(--color-agency-border)] px-5 py-2 rounded-full">HQ: Madrid // EU</span>
           </div>
        </footer>

      </div>

      <style jsx global>{`
        .radial-gradient-setup {
          background: radial-gradient(circle at top right, #3D0C18 0%, #140408 60%);
        }
        @media print {
          body { background: #140408 !important; color: #E9EBC3 !important; }
          #printable-report { width: 100% !important; margin: 0 !important; }
          .max-w-7xl { max-width: 100% !important; }
          .print-hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
