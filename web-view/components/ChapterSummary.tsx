import React from 'react';
import { BookOpenIcon } from './icons';

const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.+?\*\*)/g);
    return (
        <>
            {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-bold text-ink-brown dark:text-parchment-light">{part.slice(2, -2)}</strong>;
                }
                return part;
            })}
        </>
    );
};

interface ChapterSummaryProps {
    summary: string | null;
    isLoading: boolean;
}

const ChapterSummary: React.FC<ChapterSummaryProps> = ({ summary, isLoading }) => {

    const renderContent = () => {
        if (isLoading) {
            return <div className="text-center text-ink-brown/70 dark:text-parchment-light/70 p-4">The historians are deciphering the Poneglyphs...</div>;
        }

        if (!summary) {
            return <div className="text-center text-bear-red p-4">Could not load chapter summary.</div>;
        }
        
        const sections = summary.split('### ').filter(s => s.trim() !== '');
        
        return sections.map((section, index) => {
            const lines = section.split('\n');
            const title = lines.shift()?.trim();
            const content = lines.join('\n').trim();
            
            return (
                 <div key={index}>
                    <h4 className="font-bold font-serif text-ink-brown dark:text-parchment-light mb-1">{title}</h4>
                    <p className="text-sm text-ink-brown/80 dark:text-parchment-light/80 leading-relaxed font-sans">
                        <SimpleMarkdown text={content} />
                    </p>
                </div>
            )
        })
    };

    return (
        <div>
            <h3 className="text-2xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-2 flex items-center">
                Current Chapter Events
            </h3>
            <div className="p-4 bg-parchment-light dark:bg-sea-shallow rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 space-y-4">
                {renderContent()}
            </div>
        </div>
    );
};

export default ChapterSummary;