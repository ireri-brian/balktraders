import { createFolderBotEntries, getInitialMiniTab } from './bot-catalog';

describe('folder-based free bot catalog', () => {
    it('opens New Bots when new bots are available', () => {
        expect(getInitialMiniTab(true, '')).toBe('NEW BOTS');
    });

    it('defaults to Premium when there are no new bots', () => {
        expect(getInitialMiniTab(false, '')).toBe('PREMIUM');
    });

    it('preserves the AI bot deep link when folder bots exist', () => {
        expect(getInitialMiniTab(true, '#over_under_engine')).toBe('AI BOTS');
    });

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

    it('puts the three featured bots in Premium and all other folder bots in New Bots', () => {
        const bots = createFolderBotEntries([
            './Parity_Even_Odd_Checker_AI-1 (1).xml',
            './MATRIX 001[💵 OFFICIAL 💵].xm.xml',
            './DIGITFLOW PRO LATEST VERSION (3).xml',
            './another_strategy.xml',
        ]);

        expect(bots.map(({ name, tab }) => ({ name, tab }))).toEqual([
            { name: 'Another Strategy', tab: 'NEW BOTS' },
            { name: 'Digitflow Pro Latest', tab: 'PREMIUM' },
            { name: 'Matrix 001', tab: 'PREMIUM' },
            { name: 'Parity Even Bot', tab: 'PREMIUM' },
        ]);
    });
});
