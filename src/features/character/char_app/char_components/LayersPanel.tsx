
import React, { useRef } from 'react';
import { Layer } from '@/features/character/char_app/char_types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { MaterialMinimizeIcon, MaterialOpenInFullIcon } from '@/shared/components/MaterialIcons';

// Simple SVG Icons for controls
const FlipIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 12L3 8m4 8l4-8m4 8V4m0 12l4-8m-4 8l-4-8" /></svg>;
const UpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>;
const DownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const ZoomInIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>;
const ZoomOutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" /></svg>;

interface LayersPanelProps {
    layers: Layer[];
    selectedLayerInstanceId: string | null;
    onSelectLayer: (instanceId: string | null) => void;
    onDeleteLayer: (instanceId: string) => void;
    onReorderLayer: (instanceId: string, direction: 'up' | 'down') => void;
    onUpdateLayer: (instanceId: string, newProps: Partial<Layer>) => void;
    themeStyles: ThemeModeStyles;
    translations: Translations;
    isMinimized: boolean;
    setIsMinimized: (isMinimized: boolean) => void;
}

const LayersPanel: React.FC<LayersPanelProps> = ({
    layers,
    selectedLayerInstanceId,
    onSelectLayer,
    onDeleteLayer,
    onReorderLayer,
    onUpdateLayer,
    themeStyles,
    translations,
    isMinimized,
    setIsMinimized,
}) => {
    
    const sortedLayers = [...layers].sort((a, b) => b.zIndex - a.zIndex);
    const selectedLayer = layers.find(l => l.instanceId === selectedLayerInstanceId);
    
    const panelRef = useRef<HTMLDivElement>(null);

    const handleToggleMinimize = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };
    
    const controlButtonClasses = `${themeStyles.secondaryButtonClasses} !p-2`;

    const handleScaleChange = (direction: 'increase' | 'decrease') => {
        if (!selectedLayer) return;
        const currentScale = selectedLayer.scale || 1;
        const newScale = direction === 'increase' 
            ? currentScale * 1.05
            : Math.max(0.1, currentScale / 1.05);
        onUpdateLayer(selectedLayer.instanceId, { scale: parseFloat(newScale.toFixed(3)) });
    };
    
    const containerClasses = `flex-grow flex flex-col rounded-lg overflow-hidden transition-all duration-300 pointer-events-auto
                       ${themeStyles.cardClasses} ${isMinimized ? 'h-auto' : 'h-60'}`;


    return (
        <div 
            ref={panelRef}
            className={containerClasses}
        >
            <div 
                className={`flex-shrink-0 flex items-center justify-between p-2 cursor-default ${themeStyles.cardTitleBarClasses}`}
            >
                <h3 className={`text-sm font-semibold`}>
                    {translations['characterStudio.layersPanel.title'] || "Camadas"} {`(${layers.length})`}
                </h3>
                <button
                    onClick={handleToggleMinimize}
                    className={`${themeStyles.secondaryButtonClasses} !p-1 !text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
                    title={isMinimized ? "Maximizar" : "Minimizar"}
                >
                    {isMinimized ? <MaterialOpenInFullIcon className="w-4 h-4" /> : <MaterialMinimizeIcon className="w-4 h-4" />}
                </button>
            </div>


            {/* Layer List & Controls */}
            {!isMinimized && (
                <div className="flex flex-col flex-grow overflow-hidden p-2">
                    {sortedLayers.length > 0 ? (
                        <ul className="flex-grow flex flex-wrap items-start gap-2 overflow-y-auto p-1 custom-scrollbar">
                            {sortedLayers.map((layer) => {
                                const isSelected = layer.instanceId === selectedLayerInstanceId;
                                return (
                                    <li
                                        key={layer.instanceId}
                                        onClick={() => onSelectLayer(layer.instanceId)}
                                        className={`p-1 rounded-md flex flex-col items-center justify-center cursor-pointer transition-all w-24 h-32 flex-shrink-0
                                            ${isSelected ? themeStyles.primaryButtonClasses + ' ring-2 ring-offset-1 ring-offset-transparent' : `${themeStyles.secondaryButtonClasses} !bg-opacity-40 hover:!bg-opacity-60`}
                                        `}
                                        style={isSelected ? {borderColor: 'currentColor'} : {}}
                                    >
                                        <img src={layer.part.imageUrl} alt={layer.part.name} className="w-20 h-20 object-contain"/>
                                        <span className="text-xs truncate w-full text-center mt-1" title={layer.part.name}>{layer.part.name}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className={`flex-grow flex items-center justify-center text-xs sm:text-sm opacity-70 ${themeStyles.text}`}>
                            {translations['characterStudio.layersPanel.noLayers'] || "Adicione partes para começar a construir seu personagem."}
                        </p>
                    )}

                    {/* Layer Controls - Now horizontal */}
                    {selectedLayer && (
                        <div className="flex-shrink-0 border-t mt-2 pt-2 flex items-center justify-center gap-2" style={{borderColor: themeStyles.cardTitleBarClasses.includes('border-black') ? 'rgba(0,0,0,0.1)' : (themeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0].replace('border-b', 'border-t') || 'rgba(255,255,255,0.1)')}}>
                            <button onClick={() => onUpdateLayer(selectedLayer.instanceId, { flipped: !selectedLayer.flipped })} className={controlButtonClasses} title={translations['characterStudio.layersPanel.flip'] || "Refletir"}>
                                <FlipIcon />
                            </button>
                            <button onClick={() => onReorderLayer(selectedLayer.instanceId, 'up')} className={controlButtonClasses} title={translations['characterStudio.layersPanel.bringForward'] || "Trazer para Frente"}>
                                <UpIcon />
                            </button>
                             <button onClick={() => onReorderLayer(selectedLayer.instanceId, 'down')} className={controlButtonClasses} title={translations['characterStudio.layersPanel.sendBackward'] || "Enviar para Trás"}>
                                <DownIcon />
                            </button>
                             <button onClick={() => handleScaleChange('increase')} className={controlButtonClasses} title={translations['characterStudio.layersPanel.increaseSize'] || "Aumentar Tamanho"}>
                                <ZoomInIcon />
                            </button>
                            <button onClick={() => handleScaleChange('decrease')} className={controlButtonClasses} title={translations['characterStudio.layersPanel.decreaseSize'] || "Diminuir Tamanho"}>
                                <ZoomOutIcon />
                            </button>
                            <button onClick={() => onDeleteLayer(selectedLayer.instanceId)} className={`${controlButtonClasses} !bg-red-500 hover:!bg-red-700 !text-white`} title={translations['characterStudio.layersPanel.deleteLayer'] || "Excluir Camada"}>
                                <DeleteIcon />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default LayersPanel;