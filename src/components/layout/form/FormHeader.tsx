import type {ReactNode} from "react";
import {observer} from "mobx-react-lite";

interface FormHeaderProps {
    title: string;
    description?: string;
    // akcje strony po prawej (np. przejście do edycji)
    children?: ReactNode;
}

const FormHeader = observer((props: FormHeaderProps) => {
    const {title, description, children} = props;

    return (
        <div className="flex items-start justify-between gap-4 border-b pb-6">
            <div className="space-y-1">
                <h1 className="text-lg font-semibold">{title}</h1>
                {description && (
                    <p className="text-xs text-muted-foreground">{description}</p>
                )}
            </div>
            {children}
        </div>
    );
});

export default FormHeader;
