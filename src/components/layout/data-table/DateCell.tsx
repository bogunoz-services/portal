// DateCell.tsx
import { format } from "date-fns"
import { enGB } from "date-fns/locale"

interface DateCellProps {
    value?: string | Date | null
    // pomiary zapisują się co kilka sekund, więc bez sekund wiersze wyglądałyby tak samo
    withSeconds?: boolean
}

const DateCell = ({ value, withSeconds = false }: DateCellProps) => {
    if (!value) return <span className="text-muted-foreground">-</span>

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        return <span className="text-muted-foreground">-</span>
    }

    return (
        <span className="tabular-nums text-muted-foreground">
            {format(date, withSeconds ? "dd MMM yyyy, HH:mm:ss" : "dd MMM yyyy, HH:mm", { locale: enGB })}
        </span>
    )
}

export default DateCell;