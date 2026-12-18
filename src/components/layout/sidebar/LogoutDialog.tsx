import {useState} from "react";
import {observer} from "mobx-react-lite";
import {SquareArrowRightExit} from "lucide-react";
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

interface LogoutDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onLogout: () => Promise<void>;
}

const LogoutDialog = observer((props: LogoutDialogProps) => {
    const {open, onOpenChange, onLogout} = props;
    const [pending, setPending] = useState(false);

    // zwykły Button zamiast AlertDialogAction - Action zamyka dialog od razu, a czekamy na signOut
    const handleLogout = async () => {
        setPending(true);
        try {
            await onLogout();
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
                        <SquareArrowRightExit />
                    </AlertDialogMedia>
                    <AlertDialogTitle>{en.logoutDialog.title}</AlertDialogTitle>
                    <AlertDialogDescription>{en.logoutDialog.description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={pending}>
                        {en.logoutDialog.cancel}
                    </AlertDialogCancel>
                    <Button variant="destructive" disabled={pending} onClick={handleLogout}>
                        {pending && <Spinner />}
                        {en.logoutDialog.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
});

export default LogoutDialog;
