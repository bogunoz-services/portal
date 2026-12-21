import {useEffect, useState} from "react";
import {observer} from "mobx-react-lite";
import {Play, Square} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {en} from "@/text/en.ts";

interface MeasurementControlProps {
    handleOnStart: () => Promise<void>;
    handleOnStop: () => Promise<void>;
    isMeasurementStarted: () => boolean;
    getMeasurementStartedAt: () => number | null;
}

const MeasurementControl = observer((props: MeasurementControlProps) => {
    const {handleOnStart, handleOnStop, isMeasurementStarted, getMeasurementStartedAt} = props;
    const [pending, setPending] = useState(false);
    const started = isMeasurementStarted();
    const startedAt = getMeasurementStartedAt();

    const handleClick = async () => {
        setPending(true);
        try {
            await (started ? handleOnStop() : handleOnStart());
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="flex items-center gap-3">
            {started && (
                <span className="flex items-center gap-2 text-xs font-medium text-success">
                    <span className="relative flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
                        <span className="relative inline-flex size-2 rounded-full bg-success" />
                    </span>
                    <span role="status" className="sr-only">{en.header.measuring}</span>
                    {startedAt !== null && <ElapsedTime since={startedAt} />}
                </span>
            )}
            <Button variant={started ? "destructive" : "default"} disabled={pending} onClick={handleClick}>
                {pending
                    ? <Spinner />
                    : started ? <Square className="fill-current" /> : <Play className="fill-current" />}
                {started ? en.header.stop : en.header.start}
            </Button>
        </div>
    );
});

const formatElapsed = (ms: number) => {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
};

const ElapsedTime = observer((props: { since: number }) => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    return <span className="tabular-nums">{formatElapsed(now - props.since)}</span>;
});

export default MeasurementControl;
