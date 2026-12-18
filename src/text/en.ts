export const en = {
    header: {
        start: "Start",
        stop: "Stop",
        themeLight: "Light theme",
        themeDark: "Dark theme",
    },
    crumbs: {
        root: "DAQQS",
        dashboardPage: "Data Fetching",
        settingsPage: "Settings",
        dataTablePage: "Experiment Data",
        fittingsSettings: "Fittings Experiment Settings",
        fittingsDashboard: "Fittings Dashboard",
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
            thermocouple_vol: "Thermocouple - Voltage",
            thermocouple_temp: "Thermocouple - Temperature",
            voltage: "Voltage",

            thermocouple_1: "E",
            thermocouple_2: "W",
        },
        dataKey: {
            dataKeyT1: "t1History",
            dataKeyT2: "t2History",
            dataKeyV: "voltageHistory",
        },
        buttons: {
            apply: "Apply",
            reset: "Reset",
        },
    },
    devicePage: {
        title: "Device Settings",
        description: "Manage hardware parameters and channels.",
        daqsSectionTitle: "DAQS Identification and Addressing",
        daqsSectionDescription: "Identifier representing the device and it's address",
        usbDeviceMappingTitle: "USB Device Port Mapping",
        usbDeviceMappingDescription: "Identifier representing the device and it's port",
        iconLabel: "Icon",
        nameLabel: "Name",
        resourceAddress: "Resource Address",
        portLabel: "Port",
        voltage: "Voltage",
        slot: "Slot",
        channel: "Channel",
        slotPlaceholder: "Select",
        channelPlaceholder: "e.g. 1",
        buttons: {
            edit: "Edit",
            save: "Save",
            cancel: "Cancel",
            add: "Add",
            delete: "Delete",
        }
    },
    dataTablePage: {
        table: {
            timeColumn: "Time",
            userColumn: "User",
            deviceColumn: "Device",
            thermocouple_1Column: "T1",
            thermocouple_2Column: "T2",
            voltageColumn: "Voltage",
        },
        filtering: {
            columnFiltering: "View",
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
            rowSelected: "row(s) selected",
        }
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
        PTRForwardModelsLabel: "PTR Forward",
        PTRForwardModelsDescription: "Available simulation models for photothermal radiometry signal calculation settings.",
        PTRConfigurationLabel: "PTR Configuration",
        PTRConfigurationDescription: "Fixed geometrical, thermal, and fitting parameters for the photothermal radiometry model.",

        dataFile: "Data .dat File",
        dataFileHint: "Columns: frequency, amplitude, phase (or the raw 9-column instrument file).",
        sampleName: "Sample name",
        numberOfStarts: "Number of Optimization Starts",
        l2: "Layer Thickness (L2) [m]",
        k1: "Thermal Conductivity Layer 1 (K1) [W/(m·K)]",
        l1: "Thickness of Layer 1 (L1) [m]",
        alfa1: "Thermal Diffusivity Layer 1 (α1) [m²/s]",
        k3: "Thermal Conductivity Substrate (K3) [W/(m·K)]",
        alfa3: "Thermal Diffusivity Substrate (α3) [m²/s]",
        r21: "Thermal Boundary Resistance (R21) [m²·K/W]",
        dPump: "Pump Beam Diameter [m]",
        anisotropy: "Thermal Anisotropy Factor",
        q: "Heating Power (Q)",
        c2: "Volumetric Heat Capacity (ρC2) [J/(m³·K)]",
        weight: "Phase Weight",
        alreadyNormalized: "Data already divided by the reference",
        frequencyUnit: "Frequency Unit in File",
        maxFrequency: "Max Frequency [Hz]",
        maxFrequencyHint: "Points above are skipped. Leave empty to use the whole range.",
        outlierThreshold: "Outlier Threshold (z-score)",
        outlierThresholdHint: "Leave empty to keep all points.",

        dataProcessingLabel: "Data Processing",

        ptGroup: {
            geometry: "Geometry",
            l1Params: "Layer 1 Parameters",
            l2Params: "Layer 2 Parameters",
            l3Params: "Layer 3 Parameters",
            flowAndMaterial: "Interface, Beam and Fitting",
        },

        buttons: {
            run: "Run Fitting",
            running: "Fitting…",
            reset: "Restore defaults",
        },

        placeholders: {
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
            anisotropyRatio: "Anisotropy Ratio",
            k2: "Thermal Conductivity",
            r32: "Thermal Boundary Resistance",
            k3: "Substrate Thermal Conductivity",
            kParallel: "Calculated In-plane Conductivity",
            r2Amp: "Amplitude Fit Goodness (R²)",
            r2Phase: "Phase Fit Goodness (R²)",
            resNorm: "Residual Norm",
        },
        charts: {
            amplitudeChart: "PTR Amplitude: Experiment vs. Fit",
            phaseChart: "PTR Phase Shift vs. Modulation Frequency",
            noSelection: "Select a fitting in the table to see its curves.",
            experiment: "Experiment",
            fit: "Fit",
            amplitudeUnit: "a.u.",
            phaseUnit: "°",
            frequencyUnit: "Hz",
        },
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