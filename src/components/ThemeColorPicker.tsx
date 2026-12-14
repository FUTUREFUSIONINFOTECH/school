import { Check, Palette } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { APP_THEMES } from '../data/themes';

interface ThemeColorPickerProps {
  compact?: boolean;
}

export function ThemeColorPicker({ compact = false }: ThemeColorPickerProps) {
  const { themeId, setThemeId } = useSchool();

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/90 border border-slate-200/80 rounded-xl"
      role="group"
      aria-label="App color theme"
    >
      <Palette className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      {!compact && (
        <span className="text-xs font-semibold text-slate-600 whitespace-nowrap hidden sm:inline">
          Theme
        </span>
      )}
      <div className="flex items-center gap-2 py-0.5">
        {APP_THEMES.map((theme) => {
          const active = theme.id === themeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setThemeId(theme.id)}
              title={theme.name}
              aria-label={theme.name}
              aria-pressed={active}
              style={{ backgroundColor: theme.swatchHex }}
              className={`w-[18px] h-[18px] rounded-full flex items-center justify-center transition-transform duration-150 cursor-pointer shrink-0 ${
                active
                  ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                  : 'hover:scale-105 opacity-85 hover:opacity-100'
              }`}
            >
              {active && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
