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
            apply: "Apply",
            reset: "Reset",
            devicePlaceholder: "DAQ6510",
        },
        empty: "No results.",
        footer: {
            rowsPerPage: "Rows per page",
            pageOf: "of",
            rowSelected: "row(s) selected",
        }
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
    },
    fittingsSettingsPage: {
        PTRForwardModelsLabel: "PTR Forward",
        PTRForwardModelsDescription: "Available simulation models for photothermal radiometry signal calculation settings.",
        PTRConfigurationLabel: "PTR Configuration",
        PTRConfigurationDescription: "Fixed geometrical, thermal, and fitting parameters for the photothermal radiometry model.",

        dataFile: "Data .dat File",
        sampleName: "Sample name",
        numberOfStarts: "Number of Optimization Starts",
        l2: "Layer Thickness (L2)",
        k1: "Thermal Conductivity Layer 1 (K1)",
        l1: "Thickness of Layer 1 (L1)",
        alfa1: "Thermal Diffusivity Layer 1 (α1)",
        k3: "Thermal Conductivity Substrate (K3)",
        alfa3: "Thermal Diffusivity Substrate (α3)",
        r21: "Thermal Boundary Resistance (R21)",
        dPump: "Pump Beam Diameter",
        anisotropy: "Thermal Anisotropy Factor",
        q: "Heating Power (Q)",
        c2: "Volumetric Heat Capacity (ρC2)",

        ptGroup: {
            geometry: "Geometry",
            l1Params: "Layer 1 Parameters",
            l3Params: "Layer 3 Parameters",
            flowAndMaterial: "Flow and Material",
        },

        placeholders: {
            sampleName: "Sample-10.10.1010",
            numberOfStarts: 1,
            useBayesianOptimization: true,
            l2: 240e-9,
            k1: 150.0,
            l1: 50e-9,
            alfa1: 2.1e-5,
            k3: 1,
            alfa3: 0.5e-7,
            r21: 1.0e-8,
            dPump: 2.4e-6,
            anisotropy: 1.94,
            q: 1.0,
            c2: 1.3e-6,
        }
    },
    fittingsDashboardPage: {
        table: {
            timeColumn: "Time",
            userColumn: "User",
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
        },
        empty: "No results.",
    },
    loginDialog: {
        continue: {
            google: "Continue with Google",
            apple: "Continue with Apple",
            facebook: "Continue with Facebook",
        },
        welcome: "Welcome back",
        signIn: "Or sign in to continue",
        logIn: "Loging in ..."
    }
};