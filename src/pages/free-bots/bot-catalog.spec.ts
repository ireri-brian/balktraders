import { createFolderBotEntries } from './bot-catalog';

describe('folder-based free bot catalog', () => {
    it('creates NEW BOTS entries from XML filenames and sorts them by display name', () => {
        expect(createFolderBotEntries(['./zebra_bot.xml', './quick-start.xml'])).toEqual([
            {
                id: 'folder-quick-start',
                xml_file: 'quick-start',
                name: 'Quick Start',
                description: 'Automatically added from the Free Bots folder.',
                tab: 'NEW BOTS',
                difficulty: 'Beginner',
                source: 'folder',
            },
            {
                id: 'folder-zebra_bot',
                xml_file: 'zebra_bot',
                name: 'Zebra Bot',
                description: 'Automatically added from the Free Bots folder.',
                tab: 'NEW BOTS',
                difficulty: 'Beginner',
                source: 'folder',
            },
        ]);
    });

    it('ignores non-XML files and empty filenames', () => {
        expect(createFolderBotEntries(['./README.md', './.xml'])).toEqual([]);
    });
});
