
// components/shared/MaterialIcons.tsx
import React from 'react';
import { 
    FaHome, FaSearch, FaUserCircle, FaCog, FaPaintBrush, FaTimes, FaDesktop, FaMoon, FaSkull, FaFlask, FaMagic, FaStar, FaBookOpen, FaGraduationCap, FaBoxOpen, FaMapMarkedAlt, FaLanguage, FaUsersCog, FaProjectDiagram, FaShieldAlt, FaGem, FaCalendarAlt, FaScroll, FaTree, FaBrain, FaDownload, FaUpload, FaArchive, FaCloudUploadAlt, FaListOl, FaFileExport, FaTrashAlt, FaPencilAlt, FaFileUpload, FaBars, FaFolderPlus, FaBookReader, FaFileSignature, FaFileMedicalAlt, FaFolderOpen, FaExpandArrowsAlt, FaKeyboard, FaCheckSquare, FaToggleOn, FaListAlt, FaMicrophoneAlt, FaTools, FaColumns, FaShapes, FaFont, FaAlignLeft, FaHashtag, FaCalendarDay, FaDotCircle, FaCaretSquareDown, FaClock, FaCalendarWeek, FaSlidersH, FaDollarSign, FaKey, FaLink, FaEnvelope, FaPhoneAlt, FaTasks, FaSearchPlus, FaImage, FaVideo, FaFileAudio, FaCloudUploadAlt as FaCloudUploadIcon, FaArrowsAltH, FaBullseye, FaMapMarkerAlt, FaExchangeAlt, FaFilter, FaRedoAlt, FaCameraRetro, FaVideoSlash, FaQrcode, FaHandPaper, FaTerminal, FaGamepad, FaShieldVirus, FaUserCheck, FaFolder, FaThLarge, FaHeading, FaMinus, FaInfoCircle, FaExclamationTriangle, FaCheckCircle, FaFingerprint, FaQuestionCircle, FaChevronDown, FaChevronUp, FaWindowMinimize, FaDatabase, FaFileCode, FaUserPlus, FaUserTag, FaPlayCircle, FaStopCircle, FaFileContract, FaFileInvoice, FaPlusSquare, FaMountain, FaMapPin, FaListUl, FaCubes,
    FaGlobe, FaRocket, FaTachometerAlt, FaUser, FaDiceD20, FaChevronLeft, FaChevronRight, FaHeart, FaSave
} from 'react-icons/fa';
import { 
    BsSunFill, BsMoonStarsFill, BsLightningFill, BsBootstrapReboot, BsSquare
} from 'react-icons/bs'; 
import { 
    IoWaterSharp, IoBedOutline, IoNewspaperOutline, IoRestaurantOutline, IoBookSharp, IoColorPaletteOutline, IoSettingsOutline, IoInformationCircleOutline, IoWarningOutline, IoCodeSlashOutline, IoDocumentTextOutline, IoMicCircleOutline, IoCameraOutline, IoVideocamOutline, IoScanOutline, IoCreateOutline, IoSearchOutline, IoGameControllerOutline, IoShieldCheckmarkOutline, IoCopyOutline, IoGridOutline, IoReorderFourOutline, IoRemoveOutline, IoHelpCircleOutline, IoSwapHorizontalOutline, IoAppsOutline, IoCheckboxOutline, IoRadioButtonOnOutline, IoCalendarOutline, IoTimeOutline, IoColorFillOutline, IoLinkOutline, IoAtOutline, IoCallOutline, IoImageOutline, IoVideocamOutline as IoVideoOutline, IoMusicalNotesOutline, IoCloudUploadOutline, IoToggleOutline, IoStarHalfOutline, IoLocationOutline, IoListCircleOutline, IoEllipsisHorizontalCircleOutline, IoAddCircleOutline, IoRemoveCircleOutline, IoMoveOutline, IoDuplicateOutline, IoAlbumsOutline, IoDocumentAttachOutline, IoCodeWorkingOutline, IoOptionsOutline, IoExtensionPuzzleOutline, IoServerOutline, IoPersonAddOutline, IoPeopleOutline, IoLogInOutline, IoLogOutOutline, IoPlayCircleOutline, IoStopCircleOutline, IoDownloadOutline, IoCloudDownloadOutline, IoCloudDoneOutline, IoAlertCircleOutline, IoDocumentsOutline, IoReorderThreeOutline, IoReturnUpBackOutline, IoReturnUpForwardOutline,
    IoChatbubblesOutline // Added import
} from 'react-icons/io5'; 
import { 
    FiCpu, FiArchive, FiChevronDown as FiChevronDownIcon, FiChevronUp as FiChevronUpIcon
} from 'react-icons/fi';
import { 
    GiDragonHead, GiSpellBook, GiCrossedSwords, GiSteampunkGoggles, GiTempleGate, GiPotionBall, GiCauldron, GiHerbsBundle, GiCook, GiPoisonBottle, GiPumpkin, GiGears, GiVineFlower, GiSlime, GiSpikedMace, GiQuillInk, GiSwapBag, GiFountainPen, GiPuzzle, GiScrollQuill, GiAnvil, GiLockedFortress, GiGalaxy, GiAncientColumns, GiAnimalSkull, GiFlowerPot, GiDinosaurBones, GiSpikedDragonHead
} from 'react-icons/gi';

// Mapping and exporting components
export { FaSave as MaterialSaveIcon };
export { FaHome as MaterialHomeIcon };
export { FaSearch as MaterialSearchIcon };
export { FaBars as MaterialMenuIcon };
export { FaUserCircle as MaterialAccountCircleIcon };
export { FaBookOpen as MaterialMenuBookIcon };
export { IoDocumentTextOutline as MaterialAssignmentIcon };
export { IoBookSharp as MaterialAutoStoriesIcon };
export { FaFileSignature as MaterialDescriptionIcon };
export { IoColorPaletteOutline as MaterialStyleIcon };
export { FaGlobe as MaterialPublicIcon };
export { FaMapMarkedAlt as MaterialMapIcon };
export { FaLanguage as MaterialTranslateIcon };
export { GiDragonHead as MaterialPetsIcon };
export { GiSpikedDragonHead as MaterialRPGSystemIcon };
export { FaUsersCog as MaterialGroupsIcon };
export { FaProjectDiagram as MaterialLanIcon };
export { FaShieldAlt as MaterialShieldIcon };
export { GiCrossedSwords as MaterialSwordsIcon };
export { GiSpellBook as MaterialSpellBookIcon };
export { GiAnvil as MaterialAnvilIcon };
export { GiSpikedMace as MaterialSpikedMaceIcon };
export { FaGem as MaterialDiamondIcon };
export { FaGamepad as MaterialSmartToyIcon };
export { FaCalendarAlt as MaterialCalendarMonthIcon };
export { FaScroll as MaterialHistoryEduIcon };
export { GiTempleGate as MaterialTempleHinduIcon };
export { GiDinosaurBones as MaterialPestControlRodentIcon };
export { FaTree as MaterialForestIcon };
export { FaBrain as MaterialPsychologyIcon };
export { FaFlask as MaterialScienceIcon };
export { GiPotionBall as MaterialFilterVintageIcon };
export { GiHerbsBundle as MaterialGrassIcon };
export { IoRestaurantOutline as MaterialRestaurantMenuIcon };
export { FaShieldVirus as MaterialBugReportIcon };
export { IoColorPaletteOutline as MaterialPaletteIcon };
export { FaFileMedicalAlt as MaterialNoteAddIcon };
export { FaFolder as MaterialFolderSpecialIcon };
export { FaFolderPlus as MaterialCreateNewFolderIcon };
export { IoBookSharp as MaterialLocalLibraryIcon };
export { FaUserPlus as MaterialPersonAddIcon };
export { FaUserCheck as MaterialPersonSearchIcon };
export { FaDatabase as MaterialStorageIcon };
export { FaFileCode as MaterialDataObjectIcon };
export { FaInfoCircle as MaterialInfoIcon };
export { FaTools as MaterialBuildIcon };
export { FaMapPin as MaterialAddLocationAltIcon };
export { FaListUl as MaterialViewListIcon };
export { IoChatbubblesOutline as MaterialChatbubblesOutlineIcon };
export { FaGraduationCap as MaterialSchoolIcon };
export { FaDownload as MaterialDownloadIcon };
export { FaFileUpload as MaterialFileUploadIcon };
export { FiArchive as MaterialArchiveIcon };
export { IoCloudDownloadOutline as MaterialSystemUpdateAltIcon };
export { FaTrashAlt as MaterialDeleteSweepIcon };
export { FaTimes as MaterialCloseIcon };
export { FaWindowMinimize as MaterialMinimizeIcon };
export { FaExpandArrowsAlt as MaterialOpenInFullIcon };
export { FaDesktop as MaterialDesktopWindowsIcon };
export { IoWaterSharp as MaterialWaterDropIcon };
export { FaMagic as MaterialOpacityIcon };
export { FaStar as MaterialAutoAwesomeIcon };
export { FaStar as MaterialCelebrationIcon };
export { GiVineFlower as MaterialSpaIcon };
export { BsLightningFill as MaterialFlashOnIcon };
export { FaSkull as MaterialSkullIcon };
export { FiCpu as MaterialDeveloperBoardIcon };
export { FaExclamationTriangle as MaterialWarningIcon };
export { FaCheckCircle as MaterialCheckCircleIcon };
export { FaPencilAlt as MaterialEditIcon };
export { FaPencilAlt as MaterialEditNoteIcon };
export { FaListOl as MaterialRuleIcon };
export { FaToggleOn as MaterialToggleOnIcon };
export { FaListAlt as MaterialListAltIcon };
export { FaMicrophoneAlt as MaterialMicIcon };
export { FaFont as MaterialTextFieldsIcon };
export { FaAlignLeft as MaterialShortTextIcon };
export { FaAlignLeft as MaterialSubjectIcon };
export { FaHashtag as MaterialNumbersIcon };
export { FaCalendarDay as MaterialEventIcon };
export { FaDotCircle as MaterialRadioButtonCheckedIcon };
export { FaCheckSquare as MaterialCheckBoxIcon };
export { FaCaretSquareDown as MaterialArrowDropDownCircleIcon };
export { FaTrashAlt as MaterialDeleteIcon };
export { FaPlusSquare as MaterialAddIcon };
export { FaBars as MaterialDragHandleIcon };
export { FaClock as MaterialScheduleIcon };
export { FaCalendarWeek as MaterialCalendarViewWeekIcon };
export { FaSlidersH as MaterialTuneIcon };
export { FaDollarSign as MaterialAttachMoneyIcon };
export { FaFingerprint as MaterialFingerprintIcon };
export { FaKey as MaterialPasswordIcon };
export { FaLink as MaterialLinkIcon };
export { FaEnvelope as MaterialAlternateEmailIcon };
export { FaPhoneAlt as MaterialPhoneIcon };
export { FaTasks as MaterialPlaylistAddCheckIcon };
export { FaSearchPlus as MaterialImageSearchIcon };
export { FaImage as MaterialImageIcon };
export { FaVideo as MaterialVideoCameraBackIcon };
export { FaFileAudio as MaterialAudiotrackIcon };
export { FaCloudUploadIcon as MaterialCloudUploadIcon };
export { FaArrowsAltH as MaterialLinearScaleIcon };
export { FaStar as MaterialStarRateIcon };
export { FaBullseye as MaterialAdjustIcon };
export { FaMapMarkerAlt as MaterialMyLocationIcon };
export { FaExchangeAlt as MaterialSwapHorizIcon };
export { FaColumns as MaterialViewDayIcon };
export { FaFilter as MaterialFilterListIcon };
export { FaRedoAlt as MaterialRepeatIcon };
export { FaMicrophoneAlt as MaterialKeyboardVoiceIcon };
export { FaCameraRetro as MaterialPhotoCameraIcon };
export { FaVideo as MaterialVideocamIcon };
export { FaQrcode as MaterialQrCodeScannerIcon };
export { FaHandPaper as MaterialGestureIcon };
export { FaSearchPlus as MaterialFindInPageIcon };
export { FaTerminal as MaterialKeyboardCommandKeyIcon };
export { FaShieldVirus as MaterialSecurityIcon };
export { FaUserCheck as MaterialVerifiedUserIcon };
export { FaThLarge as MaterialTabIcon };
export { FaColumns as MaterialViewColumnIcon };
export { FaHeading as MaterialTitleIcon };
export { FaMinus as MaterialHorizontalRuleIcon };
export { FaExclamationTriangle as MaterialReportProblemIcon };
export { FaKeyboard as MaterialDialpadIcon };
export { BsSquare as MaterialCheckBoxOutlineBlankIcon };
export { FaPencilAlt as MaterialEditAttributesIcon };
export { FaQuestionCircle as MaterialQuestionMarkIcon };
export { FaChevronDown as MaterialExpandMoreIcon };
export { FaChevronUp as MaterialExpandLessIcon };
export { FaWindowMinimize as MaterialKeyboardArrowDownIcon };
export { BsSunFill as MaterialLightModeIcon };
export { BsMoonStarsFill as MaterialDarkModeIcon };
export { FaPaintBrush as MaterialBrushIcon };
export { FaCog as MaterialSettingsIcon };
export { FaDiceD20 as MaterialDiceIcon };
export { IoPlayCircleOutline as MaterialPlayCircleOutlineIcon };
export { IoStopCircleOutline as MaterialStopCircleOutlineIcon };
export { FaChevronLeft as MaterialArrowBackIcon };
export { FaChevronRight as MaterialArrowForwardIcon };
export { GiSwapBag as MaterialTreasureChestIcon };
export { FaDollarSign as MaterialCoinsIcon };
export { FaTools as MaterialToolboxIcon };
export { FaMountain as MaterialTerrainIcon };
export { FaUsersCog as MaterialNaturePeopleIcon };
export { GiFountainPen as MaterialMarcialarioIcon};
export { GiScrollQuill as MaterialLiterarioIcon};
export { GiAnvil as MaterialEngenhocarioIcon};
export { GiLockedFortress as MaterialRelicarioIcon};
export { FaThLarge as MaterialCategoryIcon};
export { FaShapes as MaterialFormatShapesIcon};
export { FaHeart as MaterialHeartIcon };
export { IoSettingsOutline as MaterialSettingsIcon_Io5 }; // Exporting with a different name if needed


// Generic MaterialIcon component
interface MaterialIconProps extends React.SVGProps<SVGSVGElement> {
    iconName: string;
    className?: string;
    fontSize?: string | number;
}
export const MaterialIcon: React.FC<MaterialIconProps> = ({ iconName, className, fontSize, ...rest }) => {
    const iconMap: { [key: string]: React.FC<any> } = {
        rocket_launch: FaRocket,
        dashboard: FaTachometerAlt,
        menu_book: FaBookOpen,
        person: FaUser,
        settings: FaCog,
    };
    const IconComponent = iconMap[iconName];
    if (!IconComponent) {
        return <FaQuestionCircle className={className} style={{ fontSize }} {...rest} />; // Fallback icon
    }
    return <IconComponent className={className} style={{ fontSize }} {...rest} />;
};
