import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  APPEARANCE_PRESETS,
  HAIR_PALETTE,
  OUTFIT_PALETTE,
  drawCharacterSprite,
} from '../../game/pixelSprites';
import { AppearanceId, CharacterConfig, Direction, GameSaveState } from '../../types/game';

interface CharacterCreatorProps {
  defaultStudentName: string;
  existingSave: GameSaveState;
  onStartGame: (config: CharacterConfig, resumeExisting: boolean) => void;
  onExitToApp: () => void;
}

const DIRECTIONS: Direction[] = ['down', 'right', 'up', 'left'];

export function CharacterCreator({
  defaultStudentName,
  existingSave,
  onStartGame,
  onExitToApp,
}: CharacterCreatorProps) {
  const savedChar = existingSave.character;
  const [name, setName] = useState(savedChar?.name ?? defaultStudentName);
  const [appearanceId, setAppearanceId] = useState<AppearanceId>(
    savedChar?.appearanceId ?? 'aprendiz'
  );
  const [hairColor, setHairColor] = useState(
    savedChar?.hairColor ?? APPEARANCE_PRESETS[0].defaultHair
  );
  const [outfitColor, setOutfitColor] = useState(
    savedChar?.outfitColor ?? APPEARANCE_PRESETS[0].defaultOutfit
  );
  const [previewDirIdx, setPreviewDirIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSelectAppearance = (preset: (typeof APPEARANCE_PRESETS)[number]) => {
    setAppearanceId(preset.id);
    setHairColor(preset.defaultHair);
    setOutfitColor(preset.defaultOutfit);
  };

  // Animated pixel-art character preview
  useEffect(() => {
    let raf = 0;
    let frameCount = 0;
    const render = () => {
      frameCount += 1;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Cozy grass & dirt pedestal
          ctx.fillStyle = '#5CAE45';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#D6A665';
          ctx.fillRect(16, 72, 64, 16);

          ctx.save();
          ctx.scale(4, 4);
          const walkPhase = Math.floor(frameCount / 14) % 4;
          drawCharacterSprite(
            ctx,
            4,
            4,
            { appearanceId, hairColor, outfitColor },
            DIRECTIONS[previewDirIdx],
            walkPhase,
            true
          );
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [appearanceId, hairColor, outfitColor, previewDirIdx]);

  const currentConfig: CharacterConfig = {
    appearanceId,
    name: name.trim() || defaultStudentName || 'Explorador CASD',
    hairColor,
    outfitColor,
  };

  return (
    <div className="min-h-screen bg-[#074D2A] text-slate-900 flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-5xl w-full mx-auto my-auto bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#D6A665] pb-4">
          <div>
            <p className="text-xs font-bold text-[#0B6E3D] tracking-wide">
              Colegio CASD José Prudencio Padilla · Videojuego Educativo 2D
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#074D2A] mt-0.5">
              MECHANIC VALLEY: LA AVENTURA DE LOS MECANISMOS
            </h1>
          </div>
          <button
            type="button"
            onClick={onExitToApp}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a Exploradores
          </button>
        </div>

        {/* Saved Progress Resume Banner if available */}
        {savedChar && (
          <div className="bg-emerald-50 border-2 border-[#0B6E3D]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-[#074D2A]">
              <p className="font-bold">
                Partida guardada encontrada: {savedChar.name} (Nivel {existingSave.level})
              </p>
              <p className="text-slate-600 font-mono tabular-nums text-xs mt-0.5">
                {existingSave.discoveredZones.length}/8 zonas descubiertas · {existingSave.coins} monedas ·{' '}
                {existingSave.inventory.length} tipos de objetos
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartGame(currentConfig, true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Continuar aventura
            </button>
          </div>
        )}

        {/* Character Customization Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Sprite Preview */}
          <div className="lg:col-span-4 bg-white border-2 border-[#D6A665] rounded-2xl p-5 flex flex-col items-center text-center space-y-4">
            <canvas
              ref={canvasRef}
              width={96}
              height={96}
              className="w-32 h-32 rounded-xl border-2 border-[#0B6E3D]/30"
              style={{ imageRendering: 'pixelated' }}
            />
            <button
              type="button"
              onClick={() => setPreviewDirIdx((d) => (d + 1) % DIRECTIONS.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Girar personaje
            </button>

            <div className="w-full text-left">
              <label htmlFor="mv-player-name" className="block text-xs font-bold text-slate-700 mb-1">
                Nombre del explorador
              </label>
              <input
                id="mv-player-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={28}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
              />
            </div>
          </div>

          {/* Appearance Presets & Colors */}
          <div className="lg:col-span-8 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-800 mb-2.5">
                1. Elige la apariencia de tu personaje
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {APPEARANCE_PRESETS.map((preset) => {
                  const selected = appearanceId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectAppearance(preset)}
                      className={`p-3.5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-[#0B6E3D] text-[#074D2A]'
                          : 'bg-white border-slate-200 hover:border-[#0B6E3D]/50 text-slate-800'
                      }`}
                    >
                      <p className="text-sm font-bold">{preset.label}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{preset.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <h2 className="text-xs font-bold text-slate-700 mb-2">2. Color de cabello</h2>
                <div className="flex flex-wrap gap-2">
                  {HAIR_PALETTE.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setHairColor(hex)}
                      aria-label={`Color de cabello ${hex}`}
                      className={`w-9 h-9 rounded-lg border-2 cursor-pointer transition-transform ${
                        hairColor === hex ? 'border-slate-900 scale-110' : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold text-slate-700 mb-2">3. Color de vestimenta</h2>
                <div className="flex flex-wrap gap-2">
                  {OUTFIT_PALETTE.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setOutfitColor(hex)}
                      aria-label={`Color de vestimenta ${hex}`}
                      className={`w-9 h-9 rounded-lg border-2 cursor-pointer transition-transform ${
                        outfitColor === hex ? 'border-slate-900 scale-110' : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">Controles de Mechanic Valley:</p>
              <p>
                <strong>Computador:</strong> Muévete con <strong>WASD</strong> o{' '}
                <strong>Flechas</strong> · Interactúa con <strong>E</strong> o{' '}
                <strong>Espacio</strong> · Pausa con <strong>P / Esc</strong>.
              </p>
              <p>
                <strong>Celular / Tableta:</strong> Usa la cruceta táctil y el botón de acción en pantalla.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              {savedChar && (
                <button
                  type="button"
                  onClick={() => onStartGame(currentConfig, false)}
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Empezar partida nueva
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartGame(currentConfig, Boolean(savedChar))}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-extrabold shadow-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {savedChar ? 'Guardar apariencia y entrar' : '¡ENTRAR A MECHANIC VALLEY!'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
