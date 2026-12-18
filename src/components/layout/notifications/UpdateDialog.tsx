import {observer} from "mobx-react-lite";
import {format} from "date-fns";
import {Download} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Progress} from "@/components/ui/progress.tsx";
import {ScrollArea} from "@/components/ui/scroll-area.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {SimpleMarkdown} from "@/lib/simple-markdown.tsx";
import type {UpdateStoreInterface} from "@/stores/update-store.ts";
import {en} from "@/text/en.ts";

interface UpdateDialogProps {
    updateStore: UpdateStoreInterface;
}

const UpdateDialog = observer(({updateStore}: UpdateDialogProps) => {
    const update = updateStore.getUpdate();
    const status = updateStore.getStatus();
    const progress = updateStore.getProgress();
    const busy = status === "downloading" || status === "installing";

    if (!update) {
        return null;
    }

    return (
        <Dialog open={updateStore.isDialogOpen()} onOpenChange={updateStore.setDialogOpen}>
            <DialogContent className="sm:max-w-lg" showCloseButton={!busy}>
                <DialogHeader>
                    <DialogTitle>{en.updates.dialogTitle(update.version)}</DialogTitle>
                    <DialogDescription>
                        {en.updates.dialogDescription(update.currentVersion)}
                        {update.date && ` · ${format(update.date, "d MMM yyyy")}`}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-80 rounded-md border p-4">
                    {update.notes.trim()
                        ? <SimpleMarkdown text={update.notes}/>
                        : <p className="text-sm text-muted-foreground">{en.updates.noNotes}</p>}
                </ScrollArea>

                {busy && (
                    <div className="grid gap-2">
                        <Progress value={status === "installing" ? 100 : progress ?? undefined}/>
                        <p className="text-xs text-muted-foreground">
                            {status === "installing"
                                ? en.updates.installing
                                : en.updates.downloading(progress)}
                        </p>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" disabled={busy} onClick={() => updateStore.setDialogOpen(false)}>
                        {en.updates.later}
                    </Button>
                    <Button disabled={busy} onClick={() => void updateStore.install()}>
                        {busy ? <Spinner/> : <Download/>}
                        {en.updates.install}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
});

export default UpdateDialog;
