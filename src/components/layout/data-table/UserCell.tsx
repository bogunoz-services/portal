import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar.tsx";

interface UserCellProps {
    displayName: string;
    avatarUrl: string | null;
}

const initialsOf = (name: string) =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

const UserCell = ({displayName, avatarUrl}: UserCellProps) => (
    <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7">
            {avatarUrl && (
                <AvatarImage
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                />
            )}
            <AvatarFallback className="text-xs">{initialsOf(displayName)}</AvatarFallback>
        </Avatar>
        <span className="truncate">{displayName}</span>
    </div>
);

export default UserCell;