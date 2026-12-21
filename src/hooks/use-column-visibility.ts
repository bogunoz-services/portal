import {useEffect, useState} from "react";
import type {ColumnVisibilityState} from "@tanstack/react-table";

const readStored = (storageKey: string): ColumnVisibilityState | null => {
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        return stored !== null && typeof stored === "object" && !Array.isArray(stored) ? stored : null;
    } catch {
        // uszkodzony zapis albo brak dostępu do localStorage: wracamy do domyślnych kolumn
        return null;
    }
};

// Wybór kolumn tabeli zapamiętany na tym komputerze
export function useColumnVisibility(storageKey: string, defaults: ColumnVisibilityState = {}) {
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(
        () => readStored(storageKey) ?? defaults
    );

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(columnVisibility));
        } catch {
            // bez zapisu wybór działa do końca wizyty na stronie
        }
    }, [storageKey, columnVisibility]);

    return [columnVisibility, setColumnVisibility] as const;
}
