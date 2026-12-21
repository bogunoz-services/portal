import {useState} from "react";
import {observer} from "mobx-react-lite";
import {Trash2} from "lucide-react";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle
} from "@/components/ui/alert-dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {en} from "@/text/en.ts";

interface DeleteDeviceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDelete: () => Promise<void>;
}

const DeleteDeviceDialog = observer((props: DeleteDeviceDialogProps) => {
    const {open, onOpenChange, onDelete} = props;
    const [pending, setPending] = useState(false);

    // zwykły Button zamiast AlertDialogAction - Action zamyka dialog od razu, a czekamy na usunięcie
    const handleDelete = async () => {
        setPending(true);
        try {
            await onDelete();
            onOpenChange(false);
        } finally {
            setPending(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogMedia className="bg-destructive/10 text-destructive">
                        <Trash2 />
                    </AlertDialogMedia>
                    <AlertDialogTitle>{en.devicePage.deleteDialog.title}</AlertDialogTitle>
                    <AlertDialogDescription>{en.devicePage.deleteDialog.description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={pending}>
                        {en.devicePage.deleteDialog.cancel}
                    </AlertDialogCancel>
                    <Button variant="destructive" disabled={pending} onClick={handleDelete}>
                        {pending && <Spinner />}
                        {en.devicePage.deleteDialog.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
});

export default DeleteDeviceDialog;
