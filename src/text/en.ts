export const en = {
    header: {
        start: "Start",
        stop: "Stop",
        measuring: "Measuring",
        themeLight: "Light theme",
        themeDark: "Dark theme",
    },
    crumbs: {
        root: "DAQS",
        dashboardPage: "Dashboard",
        settingsPage: "Settings",
        dataTablePage: "Experiment Data",
        fittingsSettings: "Experiment Settings",
        fittingsDashboard: "Fittings",
    },
    deviceSwitcher: {
        menuContentLabel: "Devices",
        noDevice: "No device",
        status: {
            connected: "Connected",
            disconnected: "Disconnected",
            connecting: "Connecting…",
        },
        addButtonLabel: "Add Device",
        contextMenu: {
            select: "Select",
            delete: "Delete",
            edit: "Edit",
            info: "Info",
        },
    },
    sidebarGroups: {
        daqs: "DAQS",
        fittings: "Fittings",
    },
    sidebarTabs: {
        experimentData: "Experiment Data",
        dashboardPage: "Dashboard",
        fittingsSettings: "Experiment Settings",
        fittings: "Fittings",
    },
    sidebarUserPanel: {
        account: "Account",
        notifications: "Notifications",
        logOut: "Log Out",
        logIn: "Log In",
        guest: "Guest",
        notLoggedIn: "Not logged in",
    },
    dashboardPage: {
        charts: {
            temperature: "Temperature",
            voltage: "Voltage",

            thermocouple_1: "T1 (E)",
            thermocouple_2: "T2 (W)",
        },
        status: {
            measuring: "Measuring",
            stopped: "Measurement stopped",
            idle: "Not measuring",
        },
        windowLabel: "Visible time range",
        windows: {
            oneMinute: "1 min",
            fiveMinutes: "5 min",
            fifteenMinutes: "15 min",
            all: "All",
        },
        yRange: {
            button: "Y range",
            label: "Y range",
            auto: "Fit to data",
        },
        empty: {
            noDevice: {
                title: "No device selected",
                description: "Select a device in the sidebar and press Start.",
            },
            ready: {
                title: "Ready to measure",
                description: "Press Start to see live temperature and voltage.",
            },
            waiting: {
                title: "Waiting for the first reading…",
                description: "Charts appear as soon as the device sends data.",
            },
        },
    },
    devicePage: {
        titles: {
            add: "Add device",
            edit: "Edit device",
            inspect: "Device details",
        },
        description: "Name, connection and voltage input of the measurement device.",
        generalSection: {
            title: "General",
            description: "How the device appears in the sidebar and in the experiment data.",
        },
        connectionSection: {
            title: "Connection",
            description: "Addresses of the instruments connected to this computer. Enter them or pick from the detected devices.",
        },
        voltageSection: {
            title: "Voltage input",
            description: "Slot and channel of the DAQ the voltage signal is connected to.",
        },
        iconLabel: "Icon",
        nameLabel: "Name",
        daqAddress: "DAQ address",
        thermocoupleAddress: "Thermocouple address",
        slot: "Slot",
        channel: "Channel",
        placeholders: {
            name: "DAQ6510",
            daqAddress: "USB0::0x05E6::...",
            thermocoupleAddress: "ASRL/dev/cu.usbmodem...::INSTR",
            slot: "Select",
            channel: "e.g. 1",
        },
        detectedDevices: {
            title: "Detected devices",
            empty: "No devices found. Enter the address manually.",
        },
        buttons: {
            edit: "Edit",
            save: "Save changes",
            reset: "Reset",
            add: "Add device",
            delete: "Delete device",
        },
        deleteDialog: {
            title: "Delete device?",
            description: "The device will be removed from the list. This can't be undone.",
            cancel: "Cancel",
            confirm: "Delete",
        },
    },
    dataTablePage: {
        table: {
            timeColumn: "Time",
            userColumn: "User",
            deviceColumn: "Device",
            thermocouple_1Column: "T1 (E)",
            thermocouple_2Column: "T2 (W)",
            voltageColumn: "Voltage",
        },
        units: {
            temperature: "°C",
            voltage: "V",
        },
        filtering: {
            columnFiltering: "Columns",
            dataFiltering: "Filters",
            timeForm: "Time From",
            timeTo: "Time To",
            allDevices: "All devices",
            searchSample: "Search sample…",
            allUsers: "All users",
            apply: "Apply",
            reset: "Reset",
            devicePlaceholder: "DAQ6510",
        },
        empty: "No results.",
        emptyFiltered: "No measurements match the filters. Change or clear them.",
        footer: {
            rowsPerPage: "Rows per page",
            pageOf: "of",
        },
        columnsMenu: {
            shown: "columns shown",
            hidden: "columns hidden",
            showAll: "Show all",
        },
    },
    filters: {
        date: "Date",
        presets: {
            lastHour: "Last hour",
            last24Hours: "Last 24 hours",
            last7Days: "Last 7 days",
            last30Days: "Last 30 days",
        },
        from: "From",
        to: "To",
        until: "Until",
        timeFrom: "Time from",
        timeTo: "Time to",
        values: "Values",
        valuesDescription: "Show rows with values in the given range. Leave a field empty to skip it.",
        min: "Min",
        max: "Max",
        invalidNumber: "Enter a number, e.g. 1.5 or 2e-7",
        minGreaterThanMax: "Min is greater than max",
        all: "All",
        clear: "Clear",
        clearAll: "Clear all",
        search: "Search",
    },
    notifications: {
        retry: "Retry",
        deviceNotSelected: {
            title: "No device selected",
            description: "Choose a device from the switcher in the sidebar, then press Start again.",
        },
        measurementStart: {
            loading: "Starting measurement…",
            success: {
                title: "Measurement started",
                description: "Live readings will appear on the dashboard in a moment.",
            },
            error: {
                title: "Measurement didn't start",
                description: "Check that the device is powered on and connected, then try again.",
            },
        },
        measurementStop: {
            loading: "Stopping measurement…",
            success: {
                title: "Measurement stopped",
                description: "Recorded data is available in Experiment Data.",
            },
            error: {
                title: "Measurement didn't stop",
                description: "The device may still be recording. Try again in a moment.",
            },
        },
        measurementStalled: {
            title: "No new readings",
            description: "The measurement service isn't responding. Readings will resume automatically once it's back.",
        },
        measurementResumed: {
            title: "Readings resumed",
        },
        deviceDisconnected: {
            title: "Device disconnected",
            description: "Check the USB cable and power. The connection will be restored automatically.",
        },
        deviceReconnected: {
            title: "Device connected again",
        },
        deviceAdd: {
            success: {
                title: "Device added",
                description: "You can now select it in the sidebar.",
            },
            error: {
                title: "Device wasn't added",
                description: "Check the entered addresses and try again.",
            },
        },
        deviceUpdate: {
            success: {
                title: "Changes saved",
            },
            error: {
                title: "Changes weren't saved",
                description: "Your edits are still in the form. Try saving again.",
            },
        },
        deviceDelete: {
            success: {
                title: "Device deleted",
            },
            error: {
                title: "Device wasn't deleted",
                description: "It may still be used by a measurement. Stop it and try again.",
            },
        },
        measurementsLoad: {
            error: {
                title: "Couldn't load experiment data",
                description: "The data service is unavailable. Check your connection and retry.",
            },
        },
        userNotLoggedIn: {
            title: "Log in to run a fitting",
            description: "Results are saved under your account. Log in from the sidebar and run the fitting again.",
        },
        fittingRun: {
            loading: {
                title: "Fitting in progress…",
                description: "This usually takes up to a minute. You can leave this page; we'll let you know when it's done.",
            },
            success: {
                title: "Fitting finished",
            },
            showResults: "Show results",
            invalidInput: {
                title: "The data file couldn't be fitted",
                description: "Check the file format and the frequency unit, then try again.",
            },
            notSaved: {
                title: "Fitting finished, but the result wasn't saved",
                description: "The results service is unavailable. Run the fitting again in a moment.",
            },
            error: {
                title: "Fitting failed",
                description: "The fitting service is unavailable. Your settings are still in the form. Try again in a moment.",
            },
        },
        fittingsLoad: {
            error: {
                title: "Couldn't load fitting history",
                description: "The results service is unavailable. Check your connection and retry.",
            },
        },
        login: {
            success: {
                title: "Logged in",
            },
            error: {
                title: "Couldn't log in",
                description: "Something went wrong. Try again in a moment.",
            },
        },
        register: {
            success: {
                title: "Account created",
            },
            error: {
                title: "Couldn't create the account",
                description: "Something went wrong. Try again in a moment.",
            },
        },
        logout: {
            success: {
                title: "Logged out",
            },
            error: {
                title: "Couldn't log out",
                description: "Try again in a moment.",
            },
        },
        authErrors: {
            invalidCredentials: {
                title: "Wrong email or password",
                description: "Check your credentials and try again.",
            },
            emailInUse: {
                title: "This email is already registered",
                description: "Log in instead, or use a different email.",
            },
            weakPassword: {
                title: "Password is too weak",
                description: "Use at least 6 characters.",
            },
            tooManyRequests: {
                title: "Too many attempts",
                description: "Access is temporarily blocked. Try again in a few minutes.",
            },
            // Firebase odrzucił token Google z aplikacji desktopowej (np. klient OAuth z innego projektu)
            providerRejected: {
                title: "Google sign-in was rejected",
                description: "The app's Google client is not accepted by the sign-in service. Contact the administrator.",
            },
            differentProvider: {
                title: "Account exists with a different sign-in method",
                description: "Log in the way you did the first time, e.g. with Google or email.",
            },
            network: {
                title: "No connection",
                description: "Check your internet connection and try again.",
            },
        },
        fittingLoad: {
            error: {
                title: "Couldn't load the selected fitting",
                description: "Charts show the last loaded result. Retry or select another row.",
            },
        },
    },
    fittingsSettingsPage: {
        title: "Experiment settings",
        description: "Measurement data and fixed parameters of the photothermal radiometry (PTR) model.",

        dataSection: {
            title: "Measurement data",
            description: "File with the measured signal and the sample it belongs to.",
        },
        dataFile: "Data file",
        dataFileHint: "Columns: frequency, amplitude, phase (or the raw 9-column instrument file).",
        sampleName: "Sample name",
        frequencyUnit: "Frequency unit in file",

        processingSection: {
            title: "Data processing",
            description: "How the points are prepared before the fitting.",
        },
        alreadyNormalized: "Already normalized",
        alreadyNormalizedHint: "The data in the file is already divided by the reference.",

        parameters: {
            maxFrequency: {
                label: "Max frequency",
                unit: "Hz",
                hint: "Points above are skipped. Leave empty to use the whole range.",
            },
            outlierThreshold: {
                label: "Outlier threshold (z-score)",
                hint: "Leave empty to keep all points.",
            },
            l1: { label: "Thickness (L1)", unit: "m" },
            k1: { label: "Thermal conductivity (K1)", unit: "W/(m·K)" },
            alfa1: { label: "Thermal diffusivity (α1)", unit: "m²/s" },
            l2: { label: "Thickness (L2)", unit: "m" },
            c2: { label: "Volumetric heat capacity (ρC2)", unit: "J/(m³·K)" },
            anisotropy: { label: "Thermal anisotropy factor" },
            k3: { label: "Thermal conductivity (K3)", unit: "W/(m·K)" },
            alfa3: { label: "Thermal diffusivity (α3)", unit: "m²/s" },
            r21: { label: "Thermal boundary resistance (R21)", unit: "m²·K/W" },
            dPump: { label: "Pump beam diameter", unit: "m" },
            q: { label: "Heating power (Q)" },
            numberOfStarts: { label: "Number of optimization starts" },
            weight: { label: "Phase weight" },
        },

        ptGroup: {
            layer1: {
                title: "Layer 1",
                description: "Transducer on top of the sample.",
            },
            layer2: {
                title: "Layer 2",
                description: "Layer whose thermal conductivity is fitted.",
            },
            substrate: {
                title: "Substrate",
                description: "Layer 3, under the measured one.",
            },
            interfaceAndBeam: {
                title: "Interface and beam",
                description: "Contact between layers 1 and 2, and the pump laser.",
            },
            optimization: {
                title: "Optimization",
                description: "More starts take longer but are less likely to miss the best fit.",
            },
        },

        buttons: {
            run: "Run fitting",
            running: "Fitting…",
            reset: "Restore defaults",
            browse: "Browse",
        },

        placeholders: {
            dataFile: "No file selected",
            sampleName: "e.g. X31A",
            numberOfStarts: 8,
            l2: 393e-9,
            k1: 21.9,
            l1: 50e-9,
            alfa1: 9.4e-6,
            k3: 1,
            alfa3: 0.5e-6,
            r21: 1.0e-9,
            dPump: 2.6e-3,
            anisotropy: 2,
            q: 1.0,
            c2: 2.7e6,
            weight: 1,
            alreadyNormalized: true,
            frequencyUnit: "kHz",
            maxFrequency: 600e3,
            outlierThreshold: "",
        }
    },
    fittingsDashboardPage: {
        table: {
            timeColumn: "Time",
            userColumn: "User",
            sampleColumn: "Sample",
            anisotropyRatio: "Anisotropy ratio",
            k2: "Thermal conductivity (k₂)",
            r32: "Thermal boundary resistance (R₃₂)",
            k3: "Substrate thermal conductivity (k₃)",
            kParallel: "Calculated in-plane conductivity",
            r2Amp: "Amplitude fit goodness (R²)",
            r2Phase: "Phase fit goodness (R²)",
            resNorm: "Residual norm",
        },
        // krótkie nagłówki kolumn liczbowych; pełne nazwy wyżej są w dymku, filtrach i menu kolumn
        columnHeaders: {
            anisotropyRatio: { label: "Anisotropy" },
            k2: { label: "k₂", unit: "W/(m·K)" },
            r32: { label: "R₃₂", unit: "m²·K/W" },
            k3: { label: "k₃", unit: "W/(m·K)" },
            kParallel: { label: "k in-plane", unit: "W/(m·K)" },
            r2Amp: { label: "R² amplitude" },
            r2Phase: { label: "R² phase" },
            resNorm: { label: "Residual" },
        },
        charts: {
            amplitudeChart: "PTR amplitude",
            phaseChart: "PTR phase shift",
            amplitude: "Amplitude",
            phase: "Phase",
            frequency: "Frequency",
            noSelection: "Select a fitting in the table to see its curves.",
            experiment: "Experiment",
            fit: "Fit",
            difference: "Difference",
            amplitudeUnit: "a.u.",
            amplitudeDifferenceUnit: "%",
            phaseUnit: "°",
            frequencyUnit: "Hz",
        },
        noFitting: "No fitting selected",
        empty: "No fittings yet. Run one in Experiment Settings.",
        emptyFiltered: "No fittings match the filters. Change or clear them.",
    },
    setup: {
        modes: {
            local: {
                title: "On this computer",
                description: "All data is stored on this computer. Works without a network connection to a server.",
            },
            server: {
                title: "Connect to a server",
                description: "Data is stored on your institution's server and shared with other users. The device still connects to this computer.",
            },
        },
        localDataLocation: "Data will be stored in",
        serverUrl: {
            label: "Server address",
            description: "The address provided by your administrator.",
            test: "Test connection",
            dataPlatform: "Measurement data service",
            ptrPlatform: "Fittings data service",
        },
        insecure: {
            title: "Unencrypted connection",
            description: "This server uses http://. Use it only in a trusted local network.",
        },
        wizard: {
            title: "Welcome to DAQS",
            description: "Choose where the application should store its data.",
            changeLater: "You can change this later in Application settings.",
            finish: "Start DAQS",
        },
        settings: {
            menuItem: "Application settings",
            title: "Application settings",
            description: "Choose where the application stores its data. Saving restarts the application.",
            dataNotMoved: "Existing data is not moved between modes. Data stored on this computer stays here and is shown again when you switch back.",
            cancel: "Cancel",
            save: "Save and restart",
        },
    },
    notificationsPanel: {
        title: "Notifications",
        description: "Updates and messages about the application.",
        emptyTitle: "You're all caught up",
        emptyDescription: "New notifications will appear here.",
    },
    updates: {
        notificationTitle: (version: string) => `DAQS ${version} is available`,
        notificationDescription: (current: string) => `You have version ${current}. Click to see what's new.`,
        toastDescription: "See what's new and install it from Notifications.",
        details: "Details",
        dialogTitle: (version: string) => `What's new in DAQS ${version}`,
        dialogDescription: (current: string) => `Installed version: ${current}`,
        noNotes: "No changelog was provided for this version.",
        downloading: (progress: number | null) => progress === null ? "Downloading..." : `Downloading... ${progress}%`,
        installing: "Installing. The application will restart in a moment.",
        later: "Later",
        install: "Install and restart",
        failed: {
            title: "Update failed",
            description: "The application will keep using the current version. Try again later.",
        },
    },
    logoutDialog: {
        title: "Log out?",
        description: "You'll need to log in again to run fittings and save results.",
        cancel: "Cancel",
        confirm: "Log Out",
    },
    loginDialog: {
        continue: {
            google: "Continue with Google",
            apple: "Continue with Apple",
            facebook: "Continue with Facebook",
        },
        welcome: "Welcome back",
        createAccount: "Create an account",
        unavailable: "Not available yet",
        loginDescription: "Log in to run fittings and save results.",
        registerDescription: "Sign up with a provider or your email.",
        signIn: "Or continue with email",
        logIn: "Logging in…",
        form: {
            email: "Email",
            emailPlaceholder: "name@example.com",
            password: "Password",
            submitLogin: "Log In",
            submitRegister: "Sign Up",
            noAccount: "Don't have an account?",
            haveAccount: "Already have an account?",
            switchToRegister: "Sign up",
            switchToLogin: "Log in",
        },
    }
};