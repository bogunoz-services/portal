import type {ReactNode} from "react";
import {observer} from "mobx-react-lite";

interface FormSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
}

// Sekcja formularza: opis po lewej, pola po prawej. Linie między sekcjami rysuje rodzic (divide-y)
const FormSection = observer((props: FormSectionProps) => {
    const {title, description, children} = props;

    return (
        <section className="grid gap-x-10 gap-y-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)]">
            <div className="space-y-1">
                <h2 className="text-sm font-medium">{title}</h2>
                {description && (
                    <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
                )}
            </div>
            <div className="min-w-0 space-y-5">{children}</div>
        </section>
    );
});

export default FormSection;
