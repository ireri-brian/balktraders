export type MiniTab = 'POPULAR' | 'NORMAL' | 'PREMIUM' | 'CLASSICS' | 'AI BOTS' | 'NEW BOTS';

export type BotEntry = {
    id: string;
    xml_file: string;
    name: string;
    description: string;
    tab: MiniTab;
    difficulty: string;
    source?: 'folder';
};

export const createFolderBotEntries = (xml_paths: string[]): BotEntry[] =>
    xml_paths
        .filter(path => path.toLowerCase().endsWith('.xml'))
        .map(path => {
            const xml_file = path.split('/').pop()?.replace(/\.xml$/i, '') ?? '';
            const name = xml_file.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase());

            return {
                id: `folder-${xml_file}`,
                xml_file,
                name,
                description: 'Automatically added from the Free Bots folder.',
                tab: 'NEW BOTS' as const,
                difficulty: 'Beginner',
                source: 'folder' as const,
            };
        })
        .filter(bot => bot.xml_file.length > 0)
        .sort((left, right) => left.name.localeCompare(right.name));
