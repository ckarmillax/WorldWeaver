
import { UserManualContent } from '@/core/types';

export const userManualContent: UserManualContent = [
  {
    id: 'introduction',
    titleKey: 'userManual.introduction.title',
    icon: 'rocket_launch',
    sections: [
      { 
        id: 'intro_welcome', 
        titleKey: 'userManual.introduction.welcome.title', 
        contentKey: 'userManual.introduction.welcome.content'
      },
      { 
        id: 'intro_navigation', 
        titleKey: 'userManual.introduction.navigation.title', 
        contentKey: 'userManual.introduction.navigation.content'
      },
    ],
  },
  {
    id: 'dashboard_guide',
    titleKey: 'userManual.dashboard_guide.title',
    icon: 'dashboard',
    sections: [
      { 
        id: 'dashboard_overview', 
        titleKey: 'userManual.dashboard_guide.overview.title', 
        contentKey: 'userManual.dashboard_guide.overview.content'
      },
    ],
  },
  {
    id: 'tomes_guide',
    titleKey: 'userManual.tomes_guide.title',
    icon: 'menu_book',
    sections: [
      { 
        id: 'tomes_overview', 
        titleKey: 'userManual.tomes_guide.overview.title', 
        contentKey: 'userManual.tomes_guide.overview.content'
      },
      { 
        id: 'tomes_geogravario', 
        titleKey: 'userManual.tomes_guide.geogravario.title', 
        contentKey: 'userManual.tomes_guide.geogravario.content' 
      },
      { 
        id: 'tomes_cartografario', 
        titleKey: 'userManual.tomes_guide.cartografario.title', 
        contentKey: 'userManual.tomes_guide.cartografario.content'
      },
      // Add other tome sections here following the pattern:
      // { 
      //   id: 'tomes_linguario', 
      //   titleKey: 'userManual.tomes_guide.linguario.title', 
      //   contentKey: 'userManual.tomes_guide.linguario.content' 
      // },
      // ... and so on for all tomes.
      // For brevity, only a few are explicitly listed.
      // The actual content for these keys needs to be in the translation files.
    ],
  },
  // Other main categories like character_creation, rpg_sheets, etc. would follow here
  {
    id: 'character_creator_guide',
    titleKey: 'userManual.character_creator_guide.title',
    icon: 'person',
    sections: [
        {
            id: 'character_creator_overview',
            titleKey: 'userManual.character_creator_guide.overview.title',
            contentKey: 'userManual.character_creator_guide.overview.content'
        }
    ]
  },
  {
    id: 'settings_guide',
    titleKey: 'userManual.settings_guide.title',
    icon: 'settings',
    sections: [
        {
            id: 'settings_appearance',
            titleKey: 'userManual.settings_guide.appearance.title',
            contentKey: 'userManual.settings_guide.appearance.content'
        },
        {
            id: 'settings_data_management', // ID is correct here
            titleKey: 'userManual.settings_guide.data_management.title', // Corrected key
            contentKey: 'userManual.settings_guide.data_management.content' // Corrected key
        }
    ]
  }
];
