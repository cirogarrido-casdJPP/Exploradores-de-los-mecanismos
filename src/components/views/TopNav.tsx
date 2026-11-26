import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppSection } from '../../types/app';
import { APP_ASSETS } from '../../data/assets';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const NAV_LINKS: { id: AppSection; label: string }[] = [
  { id: 'modulos', label: 'Módulos' },
  { id: 'laboratorio', label: 'Laboratorio' },
  { id: 'retos', label: 'Retos' },
  { id: 'juegos', label: 'Juegos' },
  { id: 'mi-progreso', label: 'Mi progreso' },
];

export function TopNav({ activeSection, onNavigate }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official CASD Logo + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('panel')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#0B6E3D] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#074D2A] transition-colors"
        >
          <img
            src={APP_ASSETS.casdEmblem}
            alt="Logo Colegio CASD José Prudencio Padilla"
            className="w-9 h-9 object-contain shrink-0"
          />
          <span>Exploradores CASD</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600" aria-label="Navegación principal">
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

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('evaluacion')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'evaluacion'
                ? 'bg-[#074D2A] text-[#FDFCE6]'
                : 'bg-[#0B6E3D] text-white hover:bg-[#074D2A]'
            }`}
          >
            Evaluación Final
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
          {[
            { id: 'panel' as AppSection, label: 'Inicio' },
            { id: 'videojuego' as AppSection, label: 'Mechanic Valley (2D)' },
            ...NAV_LINKS,
          ].map((link) => {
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
        </div>
      )}
    </header>
  );
}
