// Jeden zapis liczb w formularzach: bardzo małe i bardzo duże wartości naukowo (9.4e-6, 2.7e6),
// pozostałe zwyczajnie. Bez zaokrąglania, bo wynik trafia do obliczeń
export const formatFormNumber = (value: number): string => {
    const abs = Math.abs(value);
    const scientific = abs !== 0 && (abs < 1e-2 || abs >= 1e6);

    return scientific ? value.toExponential().replace("e+", "e") : value.toString();
};
