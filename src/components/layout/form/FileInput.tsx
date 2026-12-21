import type {Ref} from "react";
import {observer} from "mobx-react-lite";
import {Paperclip} from "lucide-react";
import {cn} from "cn";
import {InputGroup, InputGroupAddon} from "@/components/ui/input-group.tsx";
import {formControlClassName} from "@/components/layout/form/form-control.ts";

interface FileInputProps {
    id: string;
    name: string;
    file: File | undefined;
    onFileChange: (file: File | undefined) => void;
    onBlur: () => void;
    inputRef: Ref<HTMLInputElement>;
    accept?: string;
    placeholder: string;
    buttonLabel: string;
    invalid: boolean;
}

// Systemowy input leży przezroczysty na całym polu, dzięki czemu klik, klawiatura
// i przeciąganie pliku działają bez dodatkowego kodu
const FileInput = observer((props: FileInputProps) => {
    const {id, name, file, onFileChange, onBlur, inputRef, accept, placeholder, buttonLabel, invalid} = props;

    return (
        <InputGroup className={cn(formControlClassName, "hover:bg-accent/50 has-disabled:opacity-50")}>
            <input
                ref={inputRef}
                id={id}
                name={name}
                type="file"
                accept={accept}
                data-slot="input-group-control"
                aria-invalid={invalid}
                className="absolute inset-0 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                onBlur={onBlur}
                onChange={(e) => onFileChange(e.target.files?.[0])}
            />
            <InputGroupAddon>
                <Paperclip />
            </InputGroupAddon>
            <span className={cn("min-w-0 flex-1 truncate px-1.5 text-xs/relaxed", !file && "text-muted-foreground")}>
                {file?.name ?? placeholder}
            </span>
            <InputGroupAddon align="inline-end" className="text-foreground">
                {buttonLabel}
            </InputGroupAddon>
        </InputGroup>
    );
});

export default FileInput;
