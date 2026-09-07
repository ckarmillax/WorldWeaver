// tomes_of_creation/bestiario/CreatureCreator.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Creature, World, Culture, Translations, CreatureAttribute, CreatureResistance } from '@/core/types';
import { useGetAllItems, useAddItem, useUpdateItem } from '@/features/app-data/crudHooks';
import { STORE_NAMES, getItemById } from '@/core/utils/db';
import { Concoction } from '@/features/tomes/apoteca/types';
import { AlchemyMaterial } from '@/features/tomes/alquimiario/types';
import { linkKey } from '@/features/tomes/shared/linkRefs';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialPetsIcon, MaterialPestControlRodentIcon, MaterialFileUploadIcon, MaterialInfoIcon, MaterialAddIcon, MaterialDeleteIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';

interface CreatureCreatorProps {
    currentThemeStyles: ThemeModeStyles;
    translations: Translations;
    onGoBack: (message?: string) => void;
    activeUserId: number | null;
    editingCreatureId: number | null;
}

const ATTRIBUTE_KEYS: (keyof CreatureAttribute)[] = ['forca', 'destreza', 'constituicao', 'inteligencia', 'sabedoria', 'carisma', 'manipulacao', 'compostura', 'instinto', 'espiritual'];
const MAX_ATTRIBUTE_POINTS = 33;

const initialFormState: Partial<Creature> = {
    name: '', photo: undefined, description: '', type: 'Besta', class: [], isFossil: false, fossilPhoto: undefined,
    attributes: { forca: 1, destreza: 1, constituicao: 1, inteligencia: 1, sabedoria: 1, carisma: 1, manipulacao: 1, compostura: 1, instinto: 1, espiritual: 1 },
    maturity: 0, longevity: '', size: 0, displacement: 0, resistances: [],
    worldId: undefined, cultureId: undefined, beliefId: '', isPoisonous: false, associatedPoison: undefined, hasMedicinalProperties: false, associatedPotion: undefined,
    associatedCuisine: '', ecologicalRelationship: '', abilities: '', associatedElement: undefined
};

const CreatureCreator: React.FC<CreatureCreatorProps> = ({ currentThemeStyles, translations, onGoBack, activeUserId, editingCreatureId }) => {
    const [formData, setFormData] = useState<Partial<Creature>>(initialFormState);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [fossilPhotoPreview, setFossilPhotoPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
    const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Creature> | null>(null);
    const [remainingPoints, setRemainingPoints] = useState(MAX_ATTRIBUTE_POINTS - 10);
    const [newClassName, setNewClassName] = useState('');
    const [newResistance, setNewResistance] = useState({ name: '', value: 0 });

    const { data: worlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
    const { data: cultures } = useGetAllItems<Culture>(STORE_NAMES.CULTURES, activeUserId);
    const { data: concoctions } = useGetAllItems<Concoction>(STORE_NAMES.CONCOCTIONS, activeUserId);
    const { data: materials } = useGetAllItems<AlchemyMaterial>(STORE_NAMES.ALCHEMY_MATERIALS, activeUserId);

    // Vínculos do Bestiário -> Boticário/Alquimiário, filtrados pelo MESMO mundo (nada de outros mundos).
    const linkedConcoctions = useMemo(
        () => (concoctions || []).filter((c) => (formData.worldId == null || c.worldId === formData.worldId)),
        [concoctions, formData.worldId],
    );
    const linkedMaterials = useMemo(
        () => (materials || []).filter((m) => (formData.worldId == null || m.worldId === formData.worldId)),
        [materials, formData.worldId],
    );
    const venomLinks = useMemo(() => linkedConcoctions.filter((c) => c.tipo === 'veneno'), [linkedConcoctions]);
    const potionLinks = useMemo(() => linkedConcoctions.filter((c) => ['poção', 'elixir', 'antídoto', 'tônico', 'filtro'].includes(c.tipo)), [linkedConcoctions]);
    const [addCreature, { isLoading: isAdding }] = useAddItem<Creature>(STORE_NAMES.CREATURES);
    const [updateCreature, { isLoading: isUpdating }] = useUpdateItem<Creature>(STORE_NAMES.CREATURES);
    
    useEffect(() => {
        if (editingCreatureId && activeUserId) {
            setIsLoading(true);
            getItemById<Creature>(STORE_NAMES.CREATURES, editingCreatureId).then(data => {
                if (data && data.userId === activeUserId) {
                    const legacy = data as unknown as Partial<Creature> & { associatedPoison?: string; associatedPotion?: string; associatedElement?: string };
                    const migrated: Partial<Creature> = {
                        ...data,
                        associatedPoison: data.associatedPoison ?? (typeof legacy.associatedPoison === 'string' && legacy.associatedPoison ? { id: 0, nome: legacy.associatedPoison } : undefined),
                        associatedPotion: data.associatedPotion ?? (typeof legacy.associatedPotion === 'string' && legacy.associatedPotion ? { id: 0, nome: legacy.associatedPotion } : undefined),
                        associatedElement: data.associatedElement ?? (typeof legacy.associatedElement === 'string' && legacy.associatedElement ? { id: 0, nome: legacy.associatedElement } : undefined),
                    };
                    setFormData(migrated);
                    setInitialFormStateForEdit(migrated);
                    if (data.photo) setPhotoPreview(data.photo);
                    if (data.fossilPhoto) setFossilPhotoPreview(data.fossilPhoto);
                } else {
                    setError(translations['creatureCreator.error.notFound']);
                }
            }).catch(err => setError((err as Error).message)).finally(() => setIsLoading(false));
        } else {
            setFormData(initialFormState);
            setInitialFormStateForEdit(initialFormState);
        }
    }, [editingCreatureId, activeUserId, translations]);
    
    useEffect(() => {
        if (formData.attributes) {
            const totalPoints = ATTRIBUTE_KEYS.reduce((sum, key) => sum + (formData.attributes![key] || 0), 0);
            setRemainingPoints(MAX_ATTRIBUTE_POINTS - totalPoints);
        }
    }, [formData.attributes]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleAttributeChange = (attr: keyof CreatureAttribute, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        const clampedValue = Math.max(1, Math.min(5, numValue));
        
        const currentAttributes: Partial<CreatureAttribute> = formData.attributes || {};
        const oldAttrValue = currentAttributes[attr] || 0;
        const currentPoints = ATTRIBUTE_KEYS.reduce((sum, key) => sum + (currentAttributes[key] || 0), 0);
        const newTotal = currentPoints - oldAttrValue + clampedValue;

        if (newTotal <= MAX_ATTRIBUTE_POINTS) {
            setFormData(prev => ({ ...prev, attributes: { ...(prev.attributes || {}), [attr]: clampedValue } as Creature['attributes'] }));
        } else {
            setError(translations['creatureCreator.error.pointsExceeded']);
        }
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>, isFossil: boolean) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
            setError(translations['creatureCreator.error.invalidPhotoType'] || "Tipo de arquivo inválido. Use JPG, PNG ou SVG.");
            return;
        }
        if (file.size > 2 * 1024 * 1024) { 
            setError(translations['creatureCreator.error.photoTooLarge'] || "Arquivo de foto muito grande. Máximo 2MB.");
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            if (isFossil) {
                setFormData(prev => ({ ...prev, fossilPhoto: result }));
                setFossilPhotoPreview(result);
            } else {
                setFormData(prev => ({ ...prev, photo: result }));
                setPhotoPreview(result);
            }
            setError(null);
        };
        reader.onerror = () => setError(translations['creatureCreator.error.photoReadFailed'] || "Erro ao ler arquivo da foto.");
        reader.readAsDataURL(file);
    };

    const handleAddClassName = () => {
        if (newClassName.trim() && !formData.class?.includes(newClassName.trim())) {
            setFormData(prev => ({ ...prev, class: [...(prev.class || []), newClassName.trim()] }));
            setNewClassName('');
        }
    };

    const handleRemoveClassName = (className: string) => {
        setFormData(prev => ({ ...prev, class: (prev.class || []).filter(c => c !== className) }));
    };
    
    const handleAddResistance = () => {
        if(newResistance.name.trim()) {
            const newRes: CreatureResistance = { ...newResistance, id: `res-${Date.now()}`};
            setFormData(prev => ({...prev, resistances: [...(prev.resistances || []), newRes]}));
            setNewResistance({ name: '', value: 0 });
        }
    };
    
    const handleRemoveResistance = (id: string) => {
        setFormData(prev => ({ ...prev, resistances: (prev.resistances || []).filter(r => r.id !== id)}));
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
        if (!formData.name?.trim()) { setError(translations['creatureCreator.error.nameRequired']); return; }
        setError(null);

        const payload = { ...formData, name: formData.name.trim() };
        try {
            if (editingCreatureId && formData.id) {
                await updateCreature({ item: payload as Creature, activeUserId });
                onGoBack(translations['creatureCreator.success.updated']);
            } else {
                await addCreature({ data: payload as Omit<Creature, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, activeUserId });
                onGoBack(translations['creatureCreator.success.created']);
            }
        } catch (err) {
            setError((err as Error).message);
        }
    };
    
    const attemptGoBack = () => {
        const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit);
        if (hasChanges) setShowCancelConfirmModal(true); else onGoBack();
    };

    const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
    const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
    const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

    return (
        <>
            <div className={currentThemeStyles.cardClasses}>
                <div className={currentThemeStyles.cardTitleBarClasses}>
                    <WindowControls />
                    <h2 className="font-bold text-sm flex items-center"><MaterialPetsIcon className="w-4 h-4 mr-2"/>{editingCreatureId ? translations['creatureCreator.title.edit'] : translations['creatureCreator.title.create']}</h2>
                    <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel']}</button>
                </div>
                <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)]`}>
                    {error && <p className="text-red-500 bg-red-100/20 p-2 rounded">{error}</p>}
                    {!activeUserId && !isLoading ? (
                         <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                            <MaterialInfoIcon className="w-8 h-8 mb-3" />
                            <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
                        </div>
                    ) : (
                        <>
                            <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.name.label']} <span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.photo.label'] || "Adicionar Foto"}</label>
                                    <div className="flex items-center space-x-4">
                                        {photoPreview ? (
                                            <img src={photoPreview} alt={translations['creatureCreator.photo.previewAlt'] || "Prévia"} className="w-24 h-24 rounded-md object-cover border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}/>
                                        ) : (
                                            <div className="w-24 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}>
                                                <MaterialPetsIcon className={`w-12 h-12 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                                            </div>
                                        )}
                                        <label htmlFor="photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
                                        <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['creatureCreator.photo.chooseFile'] || "Escolher Arquivo"}
                                        </label>
                                        <input type="file" name="photo" id="photo-upload" onChange={(e) => handlePhotoChange(e, false)} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
                                    </div>
                                    <p className="text-xs opacity-70 mt-1">{translations['creatureCreator.photo.hint'] || "PNG, JPG, SVG. Máx 2MB."}</p>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="isFossil" className="flex items-center space-x-2">
                                        <input type="checkbox" name="isFossil" id="isFossil" checked={!!formData.isFossil} onChange={handleInputChange} className="form-checkbox"/>
                                        <span>{translations['creatureCreator.isFossil.label'] || "Raça Fóssil?"}</span>
                                    </label>
                                    
                                    {formData.isFossil && (
                                        <div className="pl-6">
                                            <label className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.fossilPhoto.label'] || "Imagem do Fóssil"}</label>
                                            <div className="flex items-center space-x-4">
                                                {fossilPhotoPreview ? (
                                                    <img src={fossilPhotoPreview} alt={translations['creatureCreator.fossilPhoto.previewAlt'] || "Prévia do Fóssil"} className="w-24 h-24 rounded-md object-cover border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}/>
                                                ) : (
                                                    <div className="w-24 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}>
                                                        <MaterialPestControlRodentIcon className={`w-12 h-12 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                                                    </div>
                                                )}
                                                <label htmlFor="fossil-photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
                                                <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['creatureCreator.photo.chooseFile'] || "Escolher Arquivo"}
                                                </label>
                                                <input type="file" name="fossilPhoto" id="fossil-photo-upload" onChange={(e) => handlePhotoChange(e, true)} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
                                            </div>
                                            <p className="text-xs opacity-70 mt-1">{translations['creatureCreator.photo.hint'] || "PNG, JPG, SVG. Máx 2MB."}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div><label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.description.label']}</label><textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={3} className={inputBaseClasses} /></div>
                            
                            <fieldset className="p-3 border rounded"><legend className="font-semibold px-2">{translations['creatureCreator.attributes.title']}</legend>
                                <p className="text-xs opacity-80 mb-2">{translations['creatureCreator.attributes.pointsHint'].replace('{points}', String(remainingPoints))}</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                                    {ATTRIBUTE_KEYS.map(key => (
                                        <div key={key}><label htmlFor={key} className="text-xs capitalize">{translations[`creatureCreator.attributes.${key}`] || key}</label><input type="number" id={key} name={key} value={formData.attributes?.[key] || 1} onChange={(e) => handleAttributeChange(key, e.target.value)} min="1" max="5" className={inputBaseClasses} /></div>
                                    ))}
                                </div>
                            </fieldset>
<div><fieldset className="p-3 border rounded"><legend className="font-semibold px-2">{translations['creatureCreator.links.title'] || "Vínculos mágicos (Boticário / Alquimiário)"}</legend>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div><label className={labelBaseClasses} style={labelColorStyle}><input type="checkbox" name="isPoisonous" checked={!!formData.isPoisonous} onChange={handleInputChange} className="form-checkbox mr-1" />{translations['creatureCreator.hasPoison.label'] || "Possui Veneno?"}</label></div>
                                    <div><label htmlFor="associatedPoison" className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.associatePoison.label'] || "Veneno (Boticário)"}</label><select id="associatedPoison" name="associatedPoison" value={linkKey(formData.associatedPoison)} onChange={(e) => { const pick = venomLinks.find((c) => String(c.id) === e.target.value); setFormData(pv => ({ ...pv, associatedPoison: pick ? { id: pick.id!, nome: pick.name } : undefined })); }} className={`${inputBaseClasses} ${!formData.isPoisonous ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!formData.isPoisonous}><option value="">{translations['creatureCreator.associatePoison.placeholder'] || "Selecione o veneno"}</option>{venomLinks.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                                    <div><label className={labelBaseClasses} style={labelColorStyle}><input type="checkbox" name="hasMedicinalProperties" checked={!!formData.hasMedicinalProperties} onChange={handleInputChange} className="form-checkbox mr-1" />{translations['creatureCreator.hasMedicinalProperties.label'] || "Propriedades medicinais?"}</label></div>
                                    <div><label htmlFor="associatedPotion" className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.associatePotion.label'] || "Poção/Elixir (Boticário)"}</label><select id="associatedPotion" name="associatedPotion" value={linkKey(formData.associatedPotion)} onChange={(e) => { const pick = potionLinks.find((c) => String(c.id) === e.target.value); setFormData(pv => ({ ...pv, associatedPotion: pick ? { id: pick.id!, nome: pick.name } : undefined })); }} className={`${inputBaseClasses} ${!formData.hasMedicinalProperties ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!formData.hasMedicinalProperties}><option value="">{translations['creatureCreator.associatePotion.placeholder'] || "Selecione"}</option>{potionLinks.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                                    <div className="md:col-span-2"><label htmlFor="associatedElement" className={labelBaseClasses} style={labelColorStyle}>{translations['creatureCreator.associateElement.label'] || "Elemento / Material (Alquimiário)"}</label><select id="associatedElement" name="associatedElement" value={linkKey(formData.associatedElement)} onChange={(e) => { const pick = linkedMaterials.find((c) => String(c.id) === e.target.value); setFormData(pv => ({ ...pv, associatedElement: pick ? { id: pick.id!, nome: pick.name } : undefined })); }} className={inputBaseClasses}><option value="">{translations['creatureCreator.associateElement.placeholder'] || "Selecione um material"}</option>{linkedMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.tipo})</option>)}</select></div>
                                </div>
                            </fieldset></div>
                            
                            <div className="flex justify-end pt-4 border-t border-current/20 space-x-2"><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isAdding || isUpdating}>{isLoading ? translations['general.saving'] : translations['general.save']}</button></div>
                        </>
                    )}
                </form>
            </div>
            {showCancelConfirmModal && <ConfirmationModal isOpen={true} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>}
        </>
    );
};

export default CreatureCreator;
