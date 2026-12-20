export type BotCategory = 'PREMIUM' | 'NEW BOTS';
export type MiniTab = BotCategory | 'AI BOTS';

export type BotEntry = {
    id: string;
    xml_file: string;
    name: string;
    description: string;
    tab: BotCategory;
    difficulty: string;
    source?: 'folder';
};

export const getInitialMiniTab = (hasNewBots: boolean, hash: string): MiniTab => {
    if (hash === '#over_under_engine') return 'AI BOTS';
    return hasNewBots ? 'NEW BOTS' : 'PREMIUM';
};

export const createFolderBotEntries = (xml_paths: string[]): BotEntry[] =>
    xml_paths
        .filter(path => path.toLowerCase().endsWith('.xml'))
        .map(path => {
            const filename = path.split(/[\\/]/).pop() ?? '';
            const xml_file = filename.replace(/\.xml$/i, '');
            const normalized_filename = xml_file.toLowerCase().replace(/[^a-z0-9]/g, '');
            const premium_bot = [
                { match: 'parityevenoddchecker', name: 'Parity Even Bot' },
                { match: 'matrix001', name: 'Matrix 001' },
                { match: 'digitflowprolatest', name: 'Digitflow Pro Latest' },
            ].find(({ match }) => normalized_filename.includes(match));
            const name =
                premium_bot?.name ??
                xml_file.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase());

            return {
                id: `folder-${xml_file}`,
                xml_file,
                name,
                description: premium_bot
                    ? 'A featured premium strategy from BALKTRADERS.'
                    : 'Automatically added from the Free Bots folder.',
                tab: premium_bot ? ('PREMIUM' as const) : ('NEW BOTS' as const),
                difficulty: 'Beginner',
                source: 'folder' as const,
            };
        })
        .filter(bot => bot.xml_file.length > 0)
        .sort((left, right) => left.name.localeCompare(right.name));
