export type FrequencyUnit = "Hz" | "kHz" | "MHz";

// Pola formularza wysyłane do ptr-service (POST /api/v1/ptr/ptr-fitting, multipart/form-data)
export interface FittingConfiguration {
    // Sample
    sample_name: string
    n_start: number

    // Layer 1 (transducer)
    l1: number
    k1: number
    alfa1: number

    // Layer 2 (fitted film)
    l2: number
    rhoc2: number

    // Layer 3 (substrate)
    k3: number
    alfa3: number

    // Interface, beam and fitting
    r21: number
    d_pump: number
    Q: number
    anisotropy: number
    weight: number

    // Data file reading
    already_normalized: boolean
    frequency_unit: FrequencyUnit
    max_frequency?: number
    outlier_threshold?: number
}
