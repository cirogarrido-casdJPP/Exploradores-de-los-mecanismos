import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AppSection } from '../../types/app';
import { APP_ASSETS } from '../../data/assets';

interface TopNavProps {
  activeSection: AppSection;
  studentName?: string;
  studentCode?: string;
  onNavigate: (section: AppSection) => void;
  onLogout: () => void;
}

const NAV_LINKS: { id: AppSection; label: string }[] = [
  { id: 'modulos', label: 'Módulos' },
  { id: 'laboratorio', label: 'Laboratorio' },
  { id: 'retos', label: 'Retos' },
  { id: 'juegos', label: 'Juegos' },
  { id: 'videojuego', label: 'Mechanic Valley' },
  { id: 'mi-progreso', label: 'Mi progreso' },
];

export function TopNav({
  activeSection,
  studentName,
  studentCode,
  onNavigate,
  onLogout,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Official CASD Logo + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('panel')}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0B6E3D] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#074D2A] transition-colors"
        >
          <img
            src={APP_ASSETS.casdEmblem}
            alt="Logo Colegio CASD José Prudencio Padilla"
            className="w-9 h-9 object-contain shrink-0"
          />
          <span>Exploradores CASD</span>
        </button>

        {/* Zone 2: Concise single-line student nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600" aria-label="Navegación estudiantil">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#0B6E3D] text-[#0B6E3D]'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Student indicator + Primary Assessment Action + Logout */}
        <div className="flex items-center gap-2.5 shrink-0">
          {studentName && (
            <div className="hidden xl:flex flex-col items-end leading-tight mr-1">
              <span className="text-xs font-bold text-slate-800 max-w-[140px] truncate">
                {studentName}
              </span>
              {studentCode && (
                <span className="text-[11px] font-mono text-[#0B6E3D]">{studentCode}</span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => handleNav('evaluacion')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'evaluacion'
                ? 'bg-[#074D2A] text-[#FDFCE6]'
                : 'bg-[#0B6E3D] text-white hover:bg-[#074D2A]'
            }`}
          >
            Evaluación Final
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión estudiantil"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
          {[{ id: 'panel' as AppSection, label: 'Mi panel personal' }, ...NAV_LINKS].map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-[#0B6E3D]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onLogout();
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#DC2626] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </header>
  );
}
