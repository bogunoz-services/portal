export interface RangeValue {
    min?: number;
    max?: number;
}

export interface DateRangeValue {
    from?: string; // ISO string
    to?: string;
}

export interface FilterOption {
    value: string;
    label: string;
}
