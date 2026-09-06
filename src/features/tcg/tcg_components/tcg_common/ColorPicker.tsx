

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb, RGBColor, HSLColor } from '@/features/tcg/tcg_utils/colorUtils';
import Input from '@/features/tcg/tcg_components/tcg_common/Input';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import { ThemeModeStyles } from '@/themes/defaultTheme'; // Adjusted path

interface ColorPickerProps {
  value: string; // Current color in HEX format
  onChange: (hexColor: string) => void;
  themeStyles: ThemeModeStyles;
}

interface DebouncedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  debounceTimeout?: number;
  onDebouncedChange: (value: string) => void;
  label?: string;
  containerClassName?: string;
  themeStyles: ThemeModeStyles; // Pass themeStyles
}

const DebouncedInput: React.FC<DebouncedInputProps> = ({
  value,
  onDebouncedChange,
  debounceTimeout = 300,
  label,
  containerClassName,
  themeStyles,
  ...props
}) => {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (inputValue !== value) {
        onDebouncedChange(inputValue as string);
      } else if (props.type === "number" && Number(inputValue) !== Number(value)) {
         onDebouncedChange(inputValue as string);
      }
    }, debounceTimeout);
    return () => clearTimeout(handler);
  }, [inputValue, value, onDebouncedChange, debounceTimeout, props.type]);

  return <Input {...props} label={label} containerClassName={containerClassName} value={inputValue} onChange={e => setInputValue(e.target.value)} themeStyles={themeStyles} />;
};

interface SaturationLightnessControlProps {
  hue: number;
  saturation: number;
  lightness: number;
  onChange: (newSaturation: number, newLightness: number) => void;
  themeStyles: ThemeModeStyles;
}

const SaturationLightnessControl: React.FC<SaturationLightnessControlProps> = ({ hue, saturation, lightness, onChange, themeStyles }) => {
  const fieldRef = useRef<HTMLDivElement>(null);

  const getSLLFromMouseEvent = (e: React.MouseEvent<HTMLDivElement> | MouseEvent) => {
    if (!fieldRef.current) return null;
    const rect = fieldRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    x = Math.max(0, Math.min(x, rect.width));
    y = Math.max(0, Math.min(y, rect.height));

    const s = (x / rect.width) * 100;
    const l = (1 - (y / rect.height)) * 100;
    return { s, l };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const newSL = getSLLFromMouseEvent(e);
    if (newSL) {
      onChange(newSL.s, newSL.l);
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const newSLMove = getSLLFromMouseEvent(moveEvent);
       if (newSLMove) {
        onChange(newSLMove.s, newSLMove.l);
      }
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  const indicatorX = (saturation / 100) * (fieldRef.current?.offsetWidth || 200);
  const indicatorY = (1 - (lightness / 100)) * (fieldRef.current?.offsetHeight || 200);
  
  const labelStyle = themeStyles.text.startsWith('text-') ? `text-xs font-medium ${themeStyles.text} mb-1` : 'text-xs font-medium text-gray-400 mb-1';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text, fontSize: '0.75rem', fontWeight: 500 } : { fontSize: '0.75rem', fontWeight: 500 };


  return (
    <div className="mb-3 relative">
       <label className={`block ${labelStyle}`} style={labelColorStyle}>Saturação & Luminosidade</label>
      <div
        ref={fieldRef}
        className="w-full h-36 cursor-crosshair rounded border" // Use theme border color
        style={{
          borderColor: themeStyles.searchInputClasses.includes('border-black') ? 'black' : (themeStyles.searchInputClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[1] || 'gray-500'), // Extract border color
          backgroundColor: `hsl(${hue}, 100%, 50%)`,
          backgroundImage: `linear-gradient(to right, white, transparent), linear-gradient(to top, black, transparent)`
        }}
        onMouseDown={handleMouseDown}
        aria-label="Seletor de Saturação e Luminosidade"
      >
        <div
          className="absolute w-3 h-3 rounded-full border-2 shadow-md pointer-events-none"
          style={{
            left: `${indicatorX - 6}px`,
            top: `${indicatorY - 6}px`,
            backgroundColor: rgbToHex(hslToRgb(hue, saturation, lightness).r, hslToRgb(hue, saturation, lightness).g, hslToRgb(hue, saturation, lightness).b),
            borderColor: lightness > 50 ? (themeStyles.text === 'text-black' ? '#000000' : '#333333') : (themeStyles.text === 'text-white' ? '#FFFFFF' : '#DDDDDD'), // Dynamic border for contrast
            boxShadow: `0 0 0 1.5px ${lightness > 50 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)'}`
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

interface RgbSlidersControlProps {
  rgb: RGBColor;
  onChange: (newRgb: RGBColor) => void;
  themeStyles: ThemeModeStyles;
}
const RgbSlidersControl: React.FC<RgbSlidersControlProps> = ({ rgb, onChange, themeStyles }) => {
  const handleSliderChange = (component: keyof RGBColor, value: number) => {
    onChange({ ...rgb, [component]: value });
  };
  const labelStyle = themeStyles.text.startsWith('text-') ? `text-xs font-medium ${themeStyles.text} mb-1` : 'text-xs font-medium text-gray-400 mb-1';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text, fontSize: '0.75rem', fontWeight: 500 } : { fontSize: '0.75rem', fontWeight: 500 };


  return (
    <div className="space-y-1">
      <label className={`block ${labelStyle}`} style={labelColorStyle}>Controles RGB</label>
      {(['r', 'g', 'b'] as const).map(comp => {
        let gradient = '';
        if (comp === 'r') gradient = `linear-gradient(to right, rgb(0, ${rgb.g}, ${rgb.b}), rgb(255, ${rgb.g}, ${rgb.b}))`;
        if (comp === 'g') gradient = `linear-gradient(to right, rgb(${rgb.r}, 0, ${rgb.b}), rgb(${rgb.r}, 255, ${rgb.b}))`;
        if (comp === 'b') gradient = `linear-gradient(to right, rgb(${rgb.r}, ${rgb.g}, 0), rgb(${rgb.r}, ${rgb.g}, 255))`;
        
        return (
          <div key={comp}>
            <input
              type="range"
              min="0"
              max="255"
              value={rgb[comp]}
              onChange={(e) => handleSliderChange(comp, parseInt(e.target.value, 10))}
              className="w-full h-3 rounded-lg appearance-none cursor-pointer"
              style={{ background: gradient, accentColor: `rgb(${rgb.r},${rgb.g},${rgb.b})` }}
              aria-label={`Seletor ${comp.toUpperCase()}`}
            />
          </div>
        );
      })}
    </div>
  );
};

const MAX_CUSTOM_SWATCHES = 48;
const LOCAL_STORAGE_KEY_CUSTOM_SWATCHES = 'cardWeaverCustomColorSwatches';

const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, themeStyles }) => {
  const [hex, setHex] = useState(value);
  const [rgb, setRgb] = useState<RGBColor>(hexToRgb(value) || { r: 128, g: 128, b: 128 });
  const [hsl, setHsl] = useState<HSLColor>(rgbToHsl(rgb.r, rgb.g, rgb.b));
  const [customSwatches, setCustomSwatches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedSwatches = localStorage.getItem(LOCAL_STORAGE_KEY_CUSTOM_SWATCHES);
      if (storedSwatches) {
        const parsedSwatches = JSON.parse(storedSwatches);
        if (Array.isArray(parsedSwatches) && parsedSwatches.every(s => typeof s === 'string' && /^#([0-9A-Fa-f]{3}){1,2}$/i.test(s))) {
          setCustomSwatches(parsedSwatches.slice(0, MAX_CUSTOM_SWATCHES));
        } else {
          setCustomSwatches([]);
          localStorage.removeItem(LOCAL_STORAGE_KEY_CUSTOM_SWATCHES);
        }
      }
    } catch (e) {
      console.error("Falha ao carregar amostras de cores personalizadas do localStorage", e);
      setCustomSwatches([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_CUSTOM_SWATCHES, JSON.stringify(customSwatches));
    } catch (e) {
      console.error("Falha ao salvar amostras de cores personalizadas no localStorage", e);
    }
  }, [customSwatches]);

  useEffect(() => {
    const newRgb = hexToRgb(value);
    if (newRgb) {
      if (value !== hex) setHex(value);
      if (newRgb.r !== rgb.r || newRgb.g !== rgb.g || newRgb.b !== rgb.b) setRgb(newRgb);
      const newHsl = rgbToHsl(newRgb.r, newRgb.g, newRgb.b);
      if (newHsl.h !== hsl.h || newHsl.s !== hsl.s || newHsl.l !== hsl.l) setHsl(newHsl);
    }
  }, [value, hex, rgb, hsl]);

  const updateColorFromHex = (newHex: string) => {
    setHex(newHex);
    const newRgb = hexToRgb(newHex);
    if (newRgb) {
      setRgb(newRgb);
      setHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
      onChange(newHex);
    }
  };
  
  const updateColorFromRgb = (newRgb: RGBColor) => {
    setRgb(newRgb);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    setHex(newHex);
    setHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
    onChange(newHex);
  };

  const updateColorFromHsl = (newHsl: HSLColor) => {
    setHsl(newHsl);
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
    setRgb(newRgb);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    setHex(newHex);
    onChange(newHex);
  };

  const handleHexDebouncedChange = (newHexValue: string) => {
     if (/^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(newHexValue)) {
        let finalHex = newHexValue;
        if (!finalHex.startsWith('#')) finalHex = '#' + finalHex;
        if (finalHex.length === 4) { 
            finalHex = `#${finalHex[1]}${finalHex[1]}${finalHex[2]}${finalHex[2]}${finalHex[3]}${finalHex[3]}`;
        }
        updateColorFromHex(finalHex);
    }
  };

  const handleRgbDebouncedChange = (component: keyof RGBColor, valStr: string) => {
    const numVal = parseInt(valStr, 10);
    if (!isNaN(numVal) && numVal >= 0 && numVal <= 255) {
      updateColorFromRgb({ ...rgb, [component]: numVal });
    }
  };

  const handleHslDebouncedChange = (component: keyof HSLColor, valStr: string) => {
    const numVal = parseInt(valStr, 10);
    const maxVal = component === 'h' ? 360 : 100;
    if (!isNaN(numVal) && numVal >= 0 && numVal <= maxVal) {
      updateColorFromHsl({ ...hsl, [component]: numVal });
    }
  };

  const handleSwatchClick = (color: string) => {
    updateColorFromHex(color);
  };

  const handleAddCurrentColorToSwatches = () => {
    setCustomSwatches(prevSwatches => {
      const filteredSwatches = prevSwatches.filter(s => s !== hex);
      const newSwatches = [hex, ...filteredSwatches];
      return newSwatches.slice(0, MAX_CUSTOM_SWATCHES);
    });
  };

  const pickerBgClass = themeStyles.dashboardSectionClasses.split(' ').find(cls => cls.startsWith('bg-')) || 'bg-gray-700';
  const labelStyle = themeStyles.text.startsWith('text-') ? `block text-sm font-medium ${themeStyles.text} mb-1` : 'block text-sm font-medium text-gray-300 mb-1';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};
  const swatchBorderColor = themeStyles.searchInputClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-500';


  return (
    <div className={`space-y-3 p-3 rounded-md ${pickerBgClass}`}>
      <label className={labelStyle} style={labelColorStyle}>Cor Personalizada</label>
      
      <div>
        <div className="flex justify-between items-center mb-1">
            <label className={`${labelStyle} !text-xs !mb-0`} style={{...labelColorStyle, fontSize:'0.75rem'}}>
                Minhas Cores ({customSwatches.length}/{MAX_CUSTOM_SWATCHES})
            </label>
            <Button onClick={handleAddCurrentColorToSwatches} size="sm" variant="ghost" themeStyles={themeStyles} className="text-xs px-1 py-0.5">
                Salvar Atual
            </Button>
        </div>
        <div className="grid grid-cols-12 gap-1 mb-3"> {/* Changed from grid-cols-8 */}
            {Array.from({ length: MAX_CUSTOM_SWATCHES }).map((_, index) => {
            const color = customSwatches[index];
            if (color) {
                return (
                <button
                    key={`${color}-${index}`}
                    type="button"
                    className={`w-full aspect-square rounded-sm border ${swatchBorderColor} focus:outline-none focus:ring-1 ${themeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'}`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleSwatchClick(color)}
                    aria-label={`Selecionar cor ${color}`}
                    title={`Selecionar cor ${color}`}
                />
                );
            } else {
                return (
                <div
                    key={`empty-${index}`}
                    className={`w-full aspect-square rounded-sm border border-dashed ${swatchBorderColor.replace('border-', 'border-dashed-')} opacity-50`}
                     style={{backgroundColor: themeStyles.bodyBg === pickerBgClass.replace('bg-', '') ? 'rgba(0,0,0,0.1)' : themeStyles.bodyBg}}
                    aria-label="Espaço de amostra de cor vazio"
                />
                );
            }
            })}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          {/* HueSliderControl was here */}
          <SaturationLightnessControl 
            hue={hsl.h} 
            saturation={hsl.s} 
            lightness={hsl.l} 
            onChange={(newS, newL) => updateColorFromHsl({ ...hsl, s: newS, l: newL })} 
            themeStyles={themeStyles}
          />
        </div>
        <div>
          <RgbSlidersControl rgb={rgb} onChange={updateColorFromRgb} themeStyles={themeStyles} />
          <div className="mt-3">
             <label className={`${labelStyle} text-xs`} style={{...labelColorStyle, fontSize:'0.75rem'}}>Pré-visualização</label>
            <div 
                className={`w-full h-10 rounded border ${swatchBorderColor}`}
                style={{ backgroundColor: hex }}
                title={`Cor atual: ${hex}`}
            ></div>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2">
         <Input 
            label="HEX" 
            value={hex} 
            onChange={(e) => { 
              setHex(e.target.value); 
              if (/^#([0-9A-Fa-f]{3}){1,2}$/i.test(e.target.value)) {
                updateColorFromHex(e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value);
              }
            }}
            onBlur={(e) => handleHexDebouncedChange(e.target.value)}
            containerClassName="mb-0"
            maxLength={7}
            placeholder="#RRGGBB"
            themeStyles={themeStyles}
        />
        <div className="grid grid-cols-3 gap-2">
          <DebouncedInput label="R" type="number" min="0" max="255" value={String(Math.round(rgb.r))} onDebouncedChange={val => handleRgbDebouncedChange('r', val)} containerClassName="mb-0" themeStyles={themeStyles} />
          <DebouncedInput label="G" type="number" min="0" max="255" value={String(Math.round(rgb.g))} onDebouncedChange={val => handleRgbDebouncedChange('g', val)} containerClassName="mb-0" themeStyles={themeStyles} />
          <DebouncedInput label="B" type="number" min="0" max="255" value={String(Math.round(rgb.b))} onDebouncedChange={val => handleRgbDebouncedChange('b', val)} containerClassName="mb-0" themeStyles={themeStyles} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <DebouncedInput label="H (Matiz)" type="number" min="0" max="360" value={String(Math.round(hsl.h))} onDebouncedChange={val => handleHslDebouncedChange('h', val)} containerClassName="mb-0" themeStyles={themeStyles} />
          <DebouncedInput label="S (Sat. %)" type="number" min="0" max="100" value={String(Math.round(hsl.s))} onDebouncedChange={val => handleHslDebouncedChange('s', val)} containerClassName="mb-0" themeStyles={themeStyles} />
          <DebouncedInput label="L (Lum. %)" type="number" min="0" max="100" value={String(Math.round(hsl.l))} onDebouncedChange={val => handleHslDebouncedChange('l', val)} containerClassName="mb-0" themeStyles={themeStyles} />
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;