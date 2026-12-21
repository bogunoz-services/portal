import type {ReactNode} from "react";
import {observer} from "mobx-react-lite";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip.tsx";

interface NumberHeaderProps {
    label: string;
    unit?: string;
    // pełna nazwa kolumny pokazywana w dymku
    hint?: string;
}

// Krótki nagłówek kolumny liczbowej: symbol i jednostka, pełna nazwa po najechaniu
export const NumberHeader = observer((props: NumberHeaderProps) => {
    const {label, unit, hint} = props;

    const text = (
        <>
            {label}
            {unit && <span className="ml-1 font-normal">[{unit}]</span>}
        </>
    );

    if (!hint) {
        return <div data-numeric className="text-right">{text}</div>;
    }

    return (
        <div data-numeric className="text-right">
            <TooltipProvider delayDuration={200}>
                <Tooltip>
                    {/* span, bo cały nagłówek jest już przyciskiem sortowania */}
                    <TooltipTrigger asChild><span>{text}</span></TooltipTrigger>
                    <TooltipContent>{hint}</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </div>
    );
});

// Liczby do prawej i z równą szerokością cyfr, żeby dało się je porównywać w kolumnie
export const NumberCell = ({children}: { children: ReactNode }) => (
    <div className="text-right tabular-nums">{children}</div>
);
