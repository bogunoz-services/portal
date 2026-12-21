import {action, makeObservable, observable} from "mobx";
import {auth} from "@/lib/firebase.ts";
import {notify} from "@/lib/notify.ts";
import {en} from "@/text/en.ts";
import {ApiError} from "@/services/api/base-api-client.ts";
import {ptrService} from "@/services/ptr-service.ts";
import {fittingsDatabaseService} from "@/services/fittings-database-service.ts";
import type {FittingConfiguration} from "@/models/fitting/fitting-configuration.ts";
import type {FittingRun} from "@/models/fitting/fitting-run.ts";
import type {FittingsPage} from "@/models/fitting/fittings-page.ts";
import type {FittingDetails} from "@/models/fitting/fitting-details.ts";
import type {FittingsFormInput} from "@/features/fittings/fittings-form-schema.ts";
import type {FittingFilter} from "@/models/fitting/fitting-filter.ts";
import type {Sorting} from "@/models/filter/sorting.ts";
import type {FittingUser} from "@/models/fitting/fitting-user.ts";

export interface FittingsStoreInterface {
    runFitting: (configuration: FittingConfiguration, dataFile: File, onShowResults: () => void) => Promise<FittingRun | null>
    isFittingRunning: () => boolean

    listFittings: (filters: FittingFilter[], sorting: Sorting[], pageIndex: number, pageSize: number) => Promise<FittingsPage>
    getFitting: (fittingHash: string) => Promise<FittingDetails>
    getFittingUsers: () => Promise<FittingUser[]>

    getSelectedFittingHash: () => string | null
    selectFitting: (fittingHash: string | null) => void

    getFormDraft: () => Partial<FittingsFormInput> | null
    saveFormDraft: (draft: Partial<FittingsFormInput>) => void
}

const NOTIFICATION_IDS = {
    fittingRun: "fitting-run",
};

// k2 w powiadomieniu: tyle cyfr, ile ma sens przy niepewności dopasowania
const formatK2 = (k2: number) => `k2 = ${k2.toPrecision(3)} W/(m·K)`;

class FittingsStore implements FittingsStoreInterface {

    _fittingRunning: boolean = false;
    // wybrany rekord przeżywa przejście między stronami, więc po dopasowaniu dashboard pokazuje nowy wynik
    _selectedFittingHash: string | null = null;
    // ostatnie ustawienia formularza (bez pliku), żeby po powrocie na stronę nie wpisywać ich od nowa
    _formDraft: Partial<FittingsFormInput> | null = null;

    constructor() {
        makeObservable(this, {
            _fittingRunning: observable,
            _setFittingRunning: action,

            _selectedFittingHash: observable,
            _setSelectedFittingHash: action,
        });
    }

    _setFittingRunning = (running: boolean) => this._fittingRunning = running;
    _setSelectedFittingHash = (fittingHash: string | null) => this._selectedFittingHash = fittingHash;

    runFitting = async (configuration: FittingConfiguration, dataFile: File, onShowResults: () => void) => {
        const user = auth.currentUser;
        if (user === null) {
            notify.warning(en.notifications.userNotLoggedIn);
            return null;
        }

        this._setFittingRunning(true);
        notify.loading(en.notifications.fittingRun.loading, {id: NOTIFICATION_IDS.fittingRun});

        try {
            const result = await ptrService.runFitting(configuration, dataFile, await user.getIdToken());
            this._setSelectedFittingHash(result.hash);

            notify.success(
                {
                    title: en.notifications.fittingRun.success.title,
                    description: `${configuration.sample_name}: ${formatK2(result.results.k2)}`,
                },
                {
                    id: NOTIFICATION_IDS.fittingRun,
                    action: {label: en.notifications.fittingRun.showResults, onClick: onShowResults},
                },
            );
            return result;
        } catch (error) {
            notify.error(this._fittingErrorMessage(error), {id: NOTIFICATION_IDS.fittingRun});
            return null;
        } finally {
            this._setFittingRunning(false);
        }
    }

    // 422: zły plik albo parametry (ptr-service podaje powód w detail),
    // 502: dopasowanie się udało, ale ptr-platform-service nie zapisał wyniku
    _fittingErrorMessage = (error: unknown) => {
        if (error instanceof ApiError && error.status === 422) {
            return {
                title: en.notifications.fittingRun.invalidInput.title,
                description: error.detail ?? en.notifications.fittingRun.invalidInput.description,
            };
        }
        if (error instanceof ApiError && error.status === 502) {
            return en.notifications.fittingRun.notSaved;
        }
        return en.notifications.fittingRun.error;
    }

    isFittingRunning = () => this._fittingRunning;

    listFittings = async (filters: FittingFilter[], sorting: Sorting[], pageIndex: number, pageSize: number) =>
        await fittingsDatabaseService.listFittings(filters, sorting, pageIndex, pageSize);

    getFittingUsers = async () => await fittingsDatabaseService.getUsers();

    getFitting = async (fittingHash: string) => await fittingsDatabaseService.getFitting(fittingHash);

    getSelectedFittingHash = () => this._selectedFittingHash;

    selectFitting = (fittingHash: string | null) => this._setSelectedFittingHash(fittingHash);

    getFormDraft = () => this._formDraft;

    saveFormDraft = (draft: Partial<FittingsFormInput>) => this._formDraft = draft;
}

export const fittingsStore = new FittingsStore();
