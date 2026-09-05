import React, { useState, useRef } from 'react';
import { Layer, CharacterPart } from '@/character_creation/char_app/char_types';
import { PREVIEW_WIDTH, PREVIEW_HEIGHT } from '@/character_creation/char_app/char_constants';

interface CharacterPreviewProps {
  layers: Layer[];
  selectedLayerInstanceId: string | null;
  onSelectLayer: (instanceId: string | null) => void;
  onUpdateLayer: (instanceId: string, newProps: Partial<Layer>) => void;
  onDragInitiated: (layer: Layer, e: React.MouseEvent | React.TouchEvent) => void;
  backgroundColor?: string;
}


const CharacterPreview: React.FC<CharacterPreviewProps> = ({ layers, selectedLayerInstanceId, onSelectLayer, onUpdateLayer, onDragInitiated, backgroundColor = 'bg-gray-200' }) => {
    const previewAreaRef = useRef<HTMLDivElement>(null);

    const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, layer: Layer) => {
        if (!previewAreaRef.current) return;
        onDragInitiated(layer, e);
        e.preventDefault();
    };
    
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, layer: Layer) => {
        if (!previewAreaRef.current) return;
        onDragInitiated(layer, e);
        e.preventDefault();
    };


    return (
        <div className="relative">
            <div
                id="character-preview-area"
                ref={previewAreaRef}
                className={`relative overflow-hidden shadow-lg rounded-md ${backgroundColor}`}
                style={{ width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT, touchAction: 'none' }}
                onClick={() => onSelectLayer(null)}
            >
                {sortedLayers.map((layer) => (
                    <div
                        key={layer.instanceId}
                        onMouseDown={(e) => handleMouseDown(e, layer)}
                        onTouchStart={(e) => handleTouchStart(e, layer)}
                        onClick={(e) => {e.stopPropagation(); onSelectLayer(layer.instanceId)}}
                        className={`absolute cursor-grab active:cursor-grabbing
                                    ${selectedLayerInstanceId === layer.instanceId ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-800' : ''}
                                `}
                        style={{
                            left: `${layer.offsetX}px`,
                            top: `${layer.offsetY}px`,
                            width: `${layer.part.width}px`,
                            height: `${layer.part.height}px`,
                            zIndex: layer.zIndex,
                            transform: `scale(${layer.scale}) scaleX(${layer.flipped ? -1 : 1})`,
                            transformOrigin: 'center center',
                        }}
                    >
                        <img
                            src={layer.part.imageUrl}
                            alt={layer.part.name}
                            className="w-full h-full pointer-events-none" // prevent image's default drag behavior
                            style={{
                                objectFit: 'contain', 
                            }}
                            draggable="false"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CharacterPreview;
