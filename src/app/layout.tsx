"use client";

import React, { useState } from "react";
import { Lora, Inter } from "next/font/google";
import "./globals.css";
import { FileText, Settings, HelpCircle, LogOut, ChevronDown, Check } from "lucide-react";

const lora = Lora({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [selectedBrand, setSelectedBrand] = useState("Pachanga Club");

  const brands = [
    "Pachanga Club",
    "Goated",
    "Brave Sport",
    "Musula",
    "Stooner",
    "By Nussa",
    "Raimour"
  ];

  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#3D0C18] text-[#E9EBC3] flex h-screen overflow-hidden`}>
        {/* Sidebar Simplificada */}
        <aside className="w-64 bg-[#511020] border-r border-[#6D162B] flex flex-col z-10 shrink-0 print:hidden shadow-2xl">
          <div className="h-24 flex flex-col justify-center px-6 border-b border-[#6D162B]">
            <h1 className={`${lora.className} font-bold text-2xl tracking-tight text-[#E9EBC3]`}>
              desmarq<span className="text-[#ED6C2E] font-black">.</span>
            </h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#A0C9E0] font-black mt-1">Report Generator</p>
          </div>
          
          <nav className="flex-1 p-5 flex flex-col gap-6 mt-4">
            {/* Brands Selector */}
            <div className="space-y-3">
              <span className="text-[10px] font-black text-[#E9EBC3]/30 uppercase tracking-[0.2em] px-1">Cliente Activo</span>
              <div className="relative group">
                <select 
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-[#3D0C18] border border-[#6D162B] text-[#E9EBC3] text-xs font-bold py-3 px-4 rounded-xl appearance-none cursor-pointer focus:outline-none focus:border-[#ED6C2E]/40 transition-all shadow-inner"
                >
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#ED6C2E] pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5 pt-4">
               <span className="text-[10px] font-black text-[#E9EBC3]/30 uppercase tracking-[0.2em] px-1">Secciones</span>
               <a href="#" className="flex items-center gap-3 px-4 py-3 bg-[#ED6C2E]/10 text-[#ED6C2E] rounded-xl text-xs font-black uppercase tracking-widest border border-[#ED6C2E]/20 transition-all shadow-lg active:scale-95">
                 <FileText size={16} /> Generar Informe
               </a>
               
               <a href="#" className="flex items-center gap-3 px-4 py-3 hover:bg-[#6D162B] text-[#E9EBC3]/60 hover:text-[#E9EBC3] rounded-xl text-xs font-bold transition-all group">
                 <Settings size={16} className="group-hover:text-[#A0C9E0]" /> Configuración
               </a>
            </div>
          </nav>

          <div className="p-5 border-t border-[#6D162B] flex flex-col gap-3">
            <a href="#" className="flex items-center gap-3 px-4 py-2 hover:bg-[#6D162B] text-[#E9EBC3]/40 hover:text-[#E9EBC3] rounded-lg text-xs font-medium transition-colors">
              <HelpCircle size={16} /> Ayuda Agencia
            </a>
            <button className="flex items-center gap-3 px-4 py-2 hover:bg-rose-500/10 text-rose-400/60 hover:text-rose-400 rounded-lg text-xs font-bold transition-all mt-1 uppercase tracking-widest">
              <LogOut size={16} /> Salir
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#3D0C18]">
          {/* Canvas (Scrollable) */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-10 lg:p-14 pb-32 scroll-smooth">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
