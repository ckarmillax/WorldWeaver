
import React, { useState, useRef } from 'react';
import { Card, CardGameSystem, CardTypeYGO, CardTypeMTG, CardTypeWildfrost, FoilType } from '@/features/tcg/tcg_types';
import { MTG_COLORS } from '@/features/tcg/tcg_constants';
import { StarMaterialIcon, CameraIcon } from '@/features/tcg/tcg_components/icons/HeroIcons';
import { ThemeModeStyles } from '@/themes/defaultTheme'; // Adjusted path
import { getContrastingTextColor, calculateBrightness } from '@/features/tcg/tcg_utils/colorUtils';


const ManaCostDisplay: React.FC<{ cost: string, textColorStyle?: React.CSSProperties }> = ({ cost, textColorStyle }) => {
  if (!cost) return null;
  const parts = cost.split(/(\{[^{}]+\})/g).filter(Boolean);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('{') && part.endsWith('}')) {
          const symbol = part.substring(1, part.length - 1);
          const colorInfo = MTG_COLORS.find(c => c.symbol === symbol);
          if (colorInfo) {
            return <span key={index} className={`mana-symbol ${colorInfo.className}`}>{colorInfo.symbol}</span>;
          }
          if (!isNaN(Number(symbol))) {
             return <span key={index} className="mana-symbol mana-C">{symbol}</span>;
          }
          return <span key={index} className="mana-symbol bg-gray-400 text-black border border-black">{symbol}</span>;
        }
        return <span key={index} style={textColorStyle}>{part}</span>;
      })}
    </>
  );
};

interface CardPreviewProps {
  card: Partial<Card>;
  onImageUpload?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  currentThemeStyles: ThemeModeStyles; 
}

const CardPreview: React.FC<CardPreviewProps> = ({ card, onImageUpload, currentThemeStyles }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<{ x: number, y: number } | null>(null);
  const [startOffset, setStartOffset] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'LABEL' || (e.target as HTMLElement).tagName === 'INPUT') {
      return;
    }
    
    if ('button' in e && e.button !== 0) return;
    
    e.preventDefault();
    setIsDragging(true);

    const cardElement = cardRef.current;
    if (!cardElement) return;

    const startX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const startY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const rect = cardElement.getBoundingClientRect();
    
    const initialX = position ? position.x : rect.left;
    const initialY = position ? position.y : rect.top;

    setStartOffset({ x: startX - initialX, y: startY - initialY });

    const handleDragMove = (moveEvent: MouseEvent | TouchEvent) => {
      const moveX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const moveY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      
      const newX = moveX - startOffset.x;
      const newY = moveY - startOffset.y;

      const boundedX = Math.max(0, Math.min(newX, window.innerWidth - rect.width));
      const boundedY = Math.max(0, Math.min(newY, window.innerHeight - rect.height));

      setPosition({ x: boundedX, y: boundedY });
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
      document.removeEventListener('touchmove', handleDragMove);
      document.removeEventListener('touchend', handleDragEnd);
    };
    
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd, { once: true });
    document.addEventListener('touchmove', handleDragMove, { passive: false });
    document.addEventListener('touchend', handleDragEnd, { once: true });
  };
  
  const {
    name = "Nome da Carta",
    gameSystem = CardGameSystem.DICE_AND_FOLD, 
    cardType = "Tipo",
    cost = "",
    attack,
    defense,
    levelStar,
    rank,
    effectText = "O texto do efeito da carta vai aqui. Esta pode ser uma descrição bem longa do que a carta faz, suas habilidades e quaisquer condições especiais.",
    flavorText,
    imageUrl,
    rarity,
    attribute,
    monsterType,
    cardSuperType,
    customBgColor,
    customTextColor: cardCustomTextColor, 
    foilType = 'none',
    counter,
    tribe,
  } = card;

  const tcgTheme = currentThemeStyles.tcgDefaultCard;
  
  const cardInlineStyle: React.CSSProperties = {};
  const dynamicNameStyle: React.CSSProperties = {};
  const dynamicRegularTextStyle: React.CSSProperties = {};
  const dynamicEffectBoxStyle: React.CSSProperties = {};
  const dynamicTypeLineStyle: React.CSSProperties = {};
  
  let appliedBgClass = tcgTheme.bg;
  let effectiveNameColorClass = tcgTheme.nameText || tcgTheme.text;
  let effectiveTextColorClass = tcgTheme.text;
  let effectiveTypeLineClass = `${tcgTheme.typeLineBg} ${tcgTheme.typeLineText}`;
  let effectiveBorderColor = tcgTheme.border;
  let effectBoxClasses = `${tcgTheme.effectBoxBg} ${tcgTheme.effectBoxBorder} ${tcgTheme.effectBoxText}`;
  let gameSystemBgApplied = false; 
  
  if (customBgColor) {
    cardInlineStyle.backgroundColor = customBgColor;
    appliedBgClass = '';

    const finalTextColor = cardCustomTextColor || getContrastingTextColor(customBgColor);
    
    dynamicNameStyle.color = finalTextColor;
    dynamicRegularTextStyle.color = finalTextColor; 
    dynamicEffectBoxStyle.color = finalTextColor; 
    dynamicTypeLineStyle.color = finalTextColor; 

    effectiveNameColorClass = ''; 
    effectiveTextColorClass = ''; 

    effectiveBorderColor = calculateBrightness(customBgColor) > 128 ? 'border-gray-700' : 'border-gray-300';
    
    dynamicTypeLineStyle.backgroundColor = calculateBrightness(customBgColor) > 128 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
    effectiveTypeLineClass = 'backdrop-blur-sm'; 

    dynamicEffectBoxStyle.backgroundColor = calculateBrightness(customBgColor) > 128 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
    dynamicEffectBoxStyle.borderColor = calculateBrightness(customBgColor) > 128 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
    dynamicEffectBoxStyle.borderWidth = '1px'; 
    dynamicEffectBoxStyle.borderStyle = 'solid';
    effectBoxClasses = ''; 

    gameSystemBgApplied = false;
  } else {
    gameSystemBgApplied = false; 
    if (gameSystem === CardGameSystem.YUGIOH) {
      effectiveBorderColor = 'border-yellow-400';
      if (cardType === CardTypeYGO.MONSTER || cardType === CardTypeYGO.SYNCHRO_MONSTER || cardType === CardTypeYGO.XYZ_MONSTER || cardType === CardTypeYGO.LINK_MONSTER || cardType === CardTypeYGO.PENDULUM_MONSTER) {
        appliedBgClass = 'bg-orange-400'; 
        effectiveNameColorClass = 'text-black';
        effectiveTextColorClass = 'text-black';
        effectiveTypeLineClass = 'bg-orange-300 text-black';
        if (effectText && cardType === CardTypeYGO.MONSTER) appliedBgClass = 'bg-orange-500'; 
        if (cardType === CardTypeYGO.SYNCHRO_MONSTER) { appliedBgClass = 'bg-gray-200'; effectiveNameColorClass = 'text-black'; effectiveTextColorClass = 'text-black'; effectiveTypeLineClass = 'bg-gray-300 text-black';}
        if (cardType === CardTypeYGO.XYZ_MONSTER) { appliedBgClass = 'bg-black'; effectiveNameColorClass = 'text-white'; effectiveTextColorClass = 'text-white'; effectiveTypeLineClass = 'bg-gray-800 text-white';}
        if (cardType === CardTypeYGO.LINK_MONSTER) { appliedBgClass = 'bg-blue-800'; effectiveNameColorClass = 'text-white'; effectiveTextColorClass = 'text-white'; effectiveTypeLineClass = 'bg-blue-700 text-white';}
        if (cardType === CardTypeYGO.PENDULUM_MONSTER) appliedBgClass = 'bg-gradient-to-b from-green-500 to-orange-500';
        gameSystemBgApplied = true;
      } else if (cardType === CardTypeYGO.SPELL) {
        appliedBgClass = 'bg-teal-500'; effectiveNameColorClass = 'text-white'; effectiveTextColorClass = 'text-white'; effectiveTypeLineClass = 'bg-teal-400 text-black';
        gameSystemBgApplied = true;
      } else if (cardType === CardTypeYGO.TRAP) {
        appliedBgClass = 'bg-purple-500'; effectiveNameColorClass = 'text-white'; effectiveTextColorClass = 'text-white'; effectiveTypeLineClass = 'bg-purple-400 text-black';
        gameSystemBgApplied = true;
      }
       if (gameSystemBgApplied) { 
          const tempAppliedBgColor = appliedBgClass.includes('orange-400') ? '#FDBA74' : 
                                     appliedBgClass.includes('orange-500') ? '#F97316' : 
                                     appliedBgClass.includes('gray-200') ? '#E5E7EB' : 
                                     appliedBgClass.includes('black') ? '#000000' : 
                                     appliedBgClass.includes('blue-800') ? '#1E40AF' : 
                                     appliedBgClass.includes('teal-500') ? '#14B8A6' : 
                                     appliedBgClass.includes('purple-500') ? '#A855F7' : 
                                     '#888888';

          effectBoxClasses = `${calculateBrightness(tempAppliedBgColor) > 128 ? 'bg-black/10 border-black/20' : 'bg-white/10 border-white/20'} ${effectiveTextColorClass}`;
       }
    } else if (gameSystem === CardGameSystem.MTG) {
      let mtgBgClass = tcgTheme.bg; 
      if (cost.includes("W")) mtgBgClass = 'bg-stone-200';
      else if (cost.includes("U")) mtgBgClass = 'bg-sky-700';
      else if (cost.includes("B")) mtgBgClass = 'bg-neutral-800';
      else if (cost.includes("R")) mtgBgClass = 'bg-red-700';
      else if (cost.includes("G")) mtgBgClass = 'bg-green-700';
      else mtgBgClass = 'bg-gray-500';
      
      if (cardType === CardTypeMTG.LAND) mtgBgClass = 'bg-amber-400'; 
      
      const uniqueColors = new Set(cost.match(/[WUBRGC]/g));
      if (uniqueColors.size > 1 && !cost.match(/^[0-9C]+$/)) mtgBgClass = 'bg-yellow-500'; 

      appliedBgClass = mtgBgClass;
      effectiveNameColorClass = (mtgBgClass === 'bg-stone-200' || mtgBgClass === 'bg-amber-400' || mtgBgClass === 'bg-yellow-500') ? 'text-black' : 'text-white';
      effectiveTextColorClass = effectiveNameColorClass;
      effectiveBorderColor = 'border-black'; 
      effectiveTypeLineClass = `bg-opacity-50 backdrop-blur-sm ${effectiveNameColorClass === 'text-black' ? 'bg-gray-400 text-black' : 'bg-black text-white'}`;
      
      const tempMtgBgColor = mtgBgClass.includes('stone-200') ? '#E7E5E4' : 
                             mtgBgClass.includes('sky-700') ? '#0369A1' :
                             mtgBgClass.includes('neutral-800') ? '#262626' :
                             mtgBgClass.includes('red-700') ? '#B91C1C' :
                             mtgBgClass.includes('green-700') ? '#15803D' :
                             mtgBgClass.includes('gray-500') ? '#6B7280' :
                             mtgBgClass.includes('amber-400') ? '#FBBF24' :
                             mtgBgClass.includes('yellow-500') ? '#EAB308' :
                             '#888888';
      effectBoxClasses = `${calculateBrightness(tempMtgBgColor) > 128 ? 'bg-black/10 border-black/20' : 'bg-white/10 border-white/20'} ${effectiveTextColorClass}`;
      gameSystemBgApplied = true;
    } else if (gameSystem === CardGameSystem.WILDFROST) {
        appliedBgClass = 'bg-sky-300'; 
        effectiveNameColorClass = 'text-black';
        effectiveTextColorClass = 'text-black';
        effectiveTypeLineClass = 'bg-sky-200 text-black';
        effectiveBorderColor = 'border-blue-500';
        effectBoxClasses = `bg-sky-100/50 border-sky-200/70 text-black`; 
        gameSystemBgApplied = true;
    } else if (gameSystem === CardGameSystem.DICE_AND_FOLD) {
        appliedBgClass = 'bg-teal-700';
        effectiveNameColorClass = 'text-white';
        effectiveTextColorClass = 'text-white';
        effectiveTypeLineClass = 'bg-teal-600 text-white';
        effectiveBorderColor = 'border-teal-500';
        effectBoxClasses = `bg-black/20 border-white/30 text-white backdrop-blur-sm`;
        gameSystemBgApplied = true;
    }
  }

  const cardBaseClasses = `w-[280px] h-[400px] border-4 ${effectiveBorderColor} rounded-xl p-2.5 flex flex-col shadow-2xl select-none relative overflow-hidden transform duration-300`;
  
  const foilEffectBaseClass = foilType && foilType !== 'none' ? 'foil-effect-base' : '';
  
  let primaryFoilClass = '';
  let patternSpecificMaskClass = '';

  if (foilType === 'prismMetallic') primaryFoilClass = 'foil-prism-metallic';
  else if (foilType === 'spotUv') primaryFoilClass = 'foil-spot-uv';
  else if (foilType === 'rainbow' || foilType?.startsWith('patterned')) primaryFoilClass = 'foil-rainbow';

  if (foilType === 'patternedHexagons') patternSpecificMaskClass = 'pattern-mask-hexagons';
  else if (foilType === 'patternedStars') patternSpecificMaskClass = 'pattern-mask-stars';
  else if (foilType === 'patternedWaves') patternSpecificMaskClass = 'pattern-mask-waves';
  else if (foilType === 'patternedFractals') patternSpecificMaskClass = 'pattern-mask-fractals';

  const finalCardClasses = `${cardBaseClasses} ${foilEffectBaseClass} ${primaryFoilClass} ${patternSpecificMaskClass} ${appliedBgClass}`;
  
  const artPlaceholderContainerClasses = `w-full h-[140px] my-1.5 border-2 rounded flex items-center justify-center overflow-hidden ${tcgTheme.artPlaceholderBg} ${effectiveBorderColor === tcgTheme.border ? tcgTheme.border : effectiveBorderColor.replace(effectiveBorderColor.split('-')[0], tcgTheme.artPlaceholderBg.split('-')[0])} `;
  const artPlaceholderLabelClasses = `w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-opacity-70 transition-colors duration-150 rounded p-2 text-center ${tcgTheme.artPlaceholderText}`;
  const artPlaceholderIconClasses = `w-10 h-10 mb-1 ${tcgTheme.artPlaceholderIcon}`;
  const artPlaceholderDivClasses = `text-center p-2 ${tcgTheme.artPlaceholderText}`;
  
  const renderStarsOrRanks = (count?: number, type: 'level' | 'rank' = 'level') => {
    if (!count || count <= 0) return null;
    const starColorClass = type === 'rank' && gameSystem === CardGameSystem.YUGIOH && cardType === CardTypeYGO.XYZ_MONSTER ? 'text-yellow-400' : 'text-yellow-400';
    
    let typeLineTextColorIsDark = false;
    if (customBgColor && dynamicTypeLineStyle.color) {
      typeLineTextColorIsDark = dynamicTypeLineStyle.color === '#000000';
    } else {
      typeLineTextColorIsDark = effectiveTypeLineClass.includes('text-black') || effectiveTypeLineClass.includes('text-neutral-800') || effectiveTypeLineClass.includes('text-slate-800');
    }
    const starOpacityClass = typeLineTextColorIsDark ? 'opacity-80' : '';
    
    return (
      <div className={`flex ${type === 'rank' ? 'flex-row-reverse' : ''}`}>
        {Array.from({ length: count }).map((_, i) => (
          <span key={`${type}-${i}`} className={`${starColorClass} text-sm ${starOpacityClass}`}>⭐</span>
        ))}
      </div>
    );
  };

  const artPlaceholderId = `card-image-upload-${card.id || 'new'}`;

  const wrapperStyle: React.CSSProperties = {};
  if (position) {
    wrapperStyle.position = 'fixed';
    wrapperStyle.left = `${position.x}px`;
    wrapperStyle.top = `${position.y}px`;
    wrapperStyle.zIndex = 1000;
  } else {
    wrapperStyle.position = 'relative'; 
  }
  
  const wrapperClasses = `
    ${position ? 'shadow-2xl' : ''}
    ${isDragging ? 'scale-105 cursor-grabbing' : 'hover:scale-105 transition-transform duration-200 cursor-grab'}
  `;

  return (
    <>
      <style>{`
        /* foil styles and mana symbols can be kept here */
      `}</style>
       <div
        ref={cardRef}
        style={wrapperStyle}
        className={wrapperClasses}
        onDragStart={(e) => e.preventDefault()}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
      >
        <div 
            className={finalCardClasses} 
            style={cardInlineStyle}
        >
          <div className={`p-1 rounded-t-md ${effectiveNameColorClass} ${gameSystem === CardGameSystem.MTG && !customBgColor ? 'bg-black/30' : ''} ${customBgColor && (dynamicTypeLineStyle.backgroundColor || (calculateBrightness(customBgColor) > 128 ? 'bg-black/10' : 'bg-white/10')) }`} style={dynamicNameStyle}>
            <div className="flex justify-between items-start min-h-[22px]">
                <h2 className="font-bold text-sm leading-tight flex-grow mr-2">{name || "Carta Sem Título"}</h2>
                {cost && (
                    <div className="text-xs">
                        {gameSystem === CardGameSystem.MTG ? (
                            <div className="font-mono"><ManaCostDisplay cost={cost} textColorStyle={dynamicNameStyle}/></div>
                        ) : (
                            <div className="font-semibold">{cost}</div>
                        )}
                    </div>
                )}
            </div>
          </div>

          <div className={artPlaceholderContainerClasses}>
            {imageUrl ? (
              <img src={imageUrl} alt={name || "Arte da Carta"} className="w-full h-full object-cover" />
            ) : onImageUpload ? (
              <label 
                htmlFor={artPlaceholderId} 
                className={artPlaceholderLabelClasses} 
                style={!tcgTheme.artPlaceholderText.startsWith('text-') ? {color: tcgTheme.artPlaceholderText} : {}}
                onClick={e => e.stopPropagation()}
                onMouseDown={e => e.stopPropagation()}
                onTouchStart={e => e.stopPropagation()}
              >
                <CameraIcon className={artPlaceholderIconClasses} style={!tcgTheme.artPlaceholderIcon.startsWith('text-') ? {color: tcgTheme.artPlaceholderIcon} : {}} />
                <span className="text-xs font-semibold">Enviar Imagem</span>
                <input
                  type="file"
                  id={artPlaceholderId}
                  accept="image/*"
                  onChange={onImageUpload}
                  className="hidden"
                  aria-label="Enviar imagem da carta"
                />
              </label>
            ) : (
              <div className={artPlaceholderDivClasses} style={!tcgTheme.artPlaceholderText.startsWith('text-') ? {color: tcgTheme.artPlaceholderText} : {}}>
                <StarMaterialIcon className={`w-10 h-10 mx-auto mb-1 ${artPlaceholderIconClasses}`} style={!tcgTheme.artPlaceholderIcon.startsWith('text-') ? {color: tcgTheme.artPlaceholderIcon} : {}}/>
                <p className="text-sm">Espaço para Arte</p>
              </div>
            )}
          </div>
          
          <div className={`${effectiveTypeLineClass} px-1.5 py-0.5 rounded text-xs font-semibold flex justify-between items-center mb-1 min-h-[20px]`} style={dynamicTypeLineStyle}>
            {gameSystem === CardGameSystem.YUGIOH && cardType === CardTypeYGO.XYZ_MONSTER && rank && rank > 0 ? (
              renderStarsOrRanks(rank, 'rank')
            ) : <div className="w-[calc(12*0.35rem)]"></div> }

            <span className="flex-grow text-center">
              {cardSuperType ? `${cardSuperType} ` : ''}
              {cardType}
              {gameSystem === CardGameSystem.YUGIOH && monsterType && ` / ${monsterType}`}
              {gameSystem === CardGameSystem.WILDFROST && tribe && ` / ${tribe}`}
            </span>

            {gameSystem === CardGameSystem.YUGIOH && cardType !== CardTypeYGO.XYZ_MONSTER && levelStar && levelStar > 0 ? (
              renderStarsOrRanks(levelStar, 'level')
            ) : <div className="w-[calc(12*0.35rem)]"></div> }
          </div>

          <div className={`flex-grow rounded p-1.5 text-xs overflow-y-auto custom-scrollbar leading-snug min-h-[80px] ${effectBoxClasses}`} style={dynamicEffectBoxStyle}>
            { (gameSystem === CardGameSystem.YUGIOH && (cardType === CardTypeYGO.SPELL || cardType === CardTypeYGO.TRAP)) &&
              <p className={`font-bold mb-1 ${customBgColor ? '' : effectiveTextColorClass}`} style={customBgColor ? dynamicRegularTextStyle : {}}>[ CARTA DE {cardType === CardTypeYGO.SPELL ? CardTypeYGO.SPELL.toUpperCase() : CardTypeYGO.TRAP.toUpperCase()} ]</p>
            }
            <p className="whitespace-pre-wrap break-words">{effectText}</p>
            {flavorText && <p className={`italic mt-1.5 pt-1.5 border-t text-[10px] leading-tight break-words ${customBgColor ? 'opacity-70 border-current/30' : tcgTheme.effectBoxText + ' opacity-70 ' + tcgTheme.effectBoxBorder.replace('border-','border-t-')}`} style={dynamicRegularTextStyle}>{flavorText}</p>}
          </div>

          <div className={`flex justify-between items-center mt-1.5 text-xs px-1 ${effectiveNameColorClass}`} style={dynamicNameStyle}>
            {(gameSystem !== CardGameSystem.DICE_AND_FOLD && gameSystem !== CardGameSystem.CUSTOM_SYSTEM && gameSystem !== CardGameSystem.WILDFROST) && (attack !== undefined || defense !== undefined) && (
              <div className={`font-bold`}>
                {gameSystem === CardGameSystem.YUGIOH ? 'ATK/' : ''}
                {attack ?? '????'} 
                {gameSystem === CardGameSystem.YUGIOH ? ' DEF/' : ' / '} 
                {defense ?? '????'}
              </div>
            )}
            {(gameSystem === CardGameSystem.DICE_AND_FOLD || gameSystem === CardGameSystem.CUSTOM_SYSTEM) && (
              <div className={`font-bold`}>
                {attack && `P: ${attack}`}
                {(attack && defense) && ` / `}
                {defense && `V: ${defense}`}
                {(rank !== undefined && rank !== null) && `${(attack || defense) ? ' / ' : ''}Classe: ${rank}`}
              </div>
            )}
            {gameSystem === CardGameSystem.WILDFROST && (
              <div className="flex justify-around w-full font-bold text-center">
                {(attack !== undefined && attack !== null) && <span>ATQ: {attack}</span>}
                {(defense !== undefined && defense !== null) && <span>PV: {defense}</span>}
                {(counter !== undefined && counter !== null) && <span>CTR: {counter}</span>}
              </div>
            )}
            {rarity && gameSystem !== CardGameSystem.WILDFROST && <span className={`font-semibold`}>{rarity}</span>}
          </div>
          {rarity && gameSystem === CardGameSystem.WILDFROST && 
            <div className={`text-center text-xs mt-0.5 ${effectiveNameColorClass}`} style={dynamicNameStyle}>
              {rarity}
            </div>
          }
          {card?.id && <div className="absolute bottom-0 right-1 text-[8px] text-gray-500 opacity-50">{card.id.substring(0,8)}</div>}
        </div>
      </div>
    </>
  );
};

export default CardPreview;
