"use client";
import { SessionProvider, useSession } from "next-auth/react";
import React, { useEffect, useRef } from "react";

function ScoreBootstrapper() {
    const { status } = useSession();
    const postedRef = useRef(false);

    useEffect(() => {
        const run = async () => {
            if (status === "authenticated" && !postedRef.current) {
                try {
                    postedRef.current = true;
                    await fetch("/api/score", { method: "POST" });
                } catch (e) {
                    // Silently ignore; dashboard will still attempt fetch
                }
            }
        };
        run();
    }, [status]);

    return null;
}

export function Provider({children}:{children:React.ReactNode})
{
    return <SessionProvider>
        <ScoreBootstrapper />
        {children}
    </SessionProvider>;
}