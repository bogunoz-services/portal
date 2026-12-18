import {observer} from "mobx-react-lite";
import {Moon, Sun} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {useTheme} from "@/components/theme-provider.tsx";
import {en} from "@/text/en.ts";

const ThemeToggle = observer(() => {
    const {theme, setTheme} = useTheme();
    const isDark = theme === "dark"
        || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    const label = isDark ? en.header.themeLight : en.header.themeDark;

    return (
        <Button
            variant="ghost"
            size="icon-lg"
            title={label}
            aria-label={label}
            onClick={() => setTheme(isDark ? "light" : "dark")}
        >
            {isDark ? <Sun /> : <Moon />}
        </Button>
    );
});

export default ThemeToggle;
