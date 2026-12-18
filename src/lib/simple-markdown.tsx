import type {ReactNode} from "react";

// Minimalny renderer changelogu (pole "notes" wydania): nagłówki #/##/###, listy -/*,
// akapity oraz **pogrubienie** i `kod`. Buduje elementy React, bez wstrzykiwania HTML,
// więc treść z wydania nie może wykonać skryptu w aplikacji.

const renderInline = (text: string, keyPrefix: string): ReactNode[] =>
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((part, i) => {
        const key = `${keyPrefix}-${i}`;
        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={key}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
            return <code key={key} className="rounded bg-muted px-1 py-0.5 font-mono text-xs">{part.slice(1, -1)}</code>;
        }
        return part;
    });

export const SimpleMarkdown = ({text}: {text: string}) => {
    const blocks: ReactNode[] = [];
    let list: string[] = [];
    let paragraph: string[] = [];

    const flush = () => {
        if (list.length) {
            const items = list;
            blocks.push(
                <ul key={`ul-${blocks.length}`} className="ml-5 list-disc space-y-1">
                    {items.map((item, i) => <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>)}
                </ul>,
            );
            list = [];
        }
        if (paragraph.length) {
            blocks.push(<p key={`p-${blocks.length}`}>{renderInline(paragraph.join(" "), `p-${blocks.length}`)}</p>);
            paragraph = [];
        }
    };

    for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
        const line = raw.trim();
        const heading = /^(#{1,3})\s+(.*)$/.exec(line);
        const item = /^[-*]\s+(.*)$/.exec(line);

        if (!line) {
            flush();
        } else if (heading) {
            flush();
            const className = heading[1].length === 1 ? "text-base font-semibold" : "text-sm font-semibold";
            blocks.push(<p key={`h-${blocks.length}`} className={className}>{renderInline(heading[2], `h-${blocks.length}`)}</p>);
        } else if (item) {
            if (paragraph.length) {
                flush();
            }
            list.push(item[1]);
        } else {
            if (list.length) {
                flush();
            }
            paragraph.push(line);
        }
    }
    flush();

    return <div className="space-y-3 text-sm leading-relaxed">{blocks}</div>;
};
