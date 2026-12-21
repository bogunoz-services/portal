// Jeden zapis liczb w formularzach: bardzo małe i bardzo duże wartości naukowo (9.4e-6, 2.7e6),
// pozostałe zwyczajnie. Bez zaokrąglania, bo wynik trafia do obliczeń
export const formatFormNumber = (value: number): string => {
    const abs = Math.abs(value);
    const scientific = abs !== 0 && (abs < 1e-2 || abs >= 1e6);

    return scientific ? value.toExponential().replace("e+", "e") : value.toString();
};

// Liczby w tabelach i na wykresach. Wartości od 1e-9 (R32) do 1e6, więc bardzo małe i bardzo duże
// w zapisie naukowym; stała liczba cyfr po przecinku ułatwia porównywanie w kolumnie
export const formatTableNumber = (value: number, digits = 3): string => {
    const abs = Math.abs(value);
    if (value === 0 || (abs >= 1e-2 && abs < 1e4)) {
        return value.toFixed(digits);
    }
    return value.toExponential(digits).replace("e+", "e");
};

// Etykiety osi bez zer na końcu
export const formatAxisNumber = (value: number, digits = 3): string => Number(value.toPrecision(digits)).toString();

// 1000 -> "1 k", 2500000 -> "2.5 M"; jednostkę dopisuje się zaraz po wyniku ("1 k" + "Hz")
export const formatWithPrefix = (value: number): string => {
    if (value >= 1e6) return `${formatAxisNumber(value / 1e6)} M`;
    if (value >= 1e3) return `${formatAxisNumber(value / 1e3)} k`;
    return `${formatAxisNumber(value)} `;
};

// Odczyt z wykresu: 4 cyfry znaczące niezależnie od rzędu wielkości (0.03921, 1.234e-5)
export const formatSignificant = (value: number): string => {
    const abs = Math.abs(value);
    return value === 0 || (abs >= 1e-3 && abs < 1e4)
        ? value.toPrecision(4)
        : value.toExponential(3).replace("e+", "e");
};
