import {observer} from "mobx-react-lite";
import type {LucideIcon} from "lucide-react";
import {CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";

interface SectionHeaderProps {
    title: string;
    description?: string;
    icon: LucideIcon;
}

const SectionHeader = observer((props: SectionHeaderProps) => {
    const {title, description, icon: Icon} = props;

    return (
        <CardHeader className="border-b">
            <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md border text-muted-foreground">
                    <Icon className="size-4" />
                </div>
                <div className="min-w-0 space-y-0.5">
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                    {description && (
                        <CardDescription className="text-xs leading-relaxed">{description}</CardDescription>
                    )}
                </div>
            </div>
        </CardHeader>
    );
});

export default SectionHeader;
