"use client";
import * as React from "react";
import { FaGithub } from "react-icons/fa6";
import { signIn } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Status = "idle" | "connecting" | "connected";

export function SocialConnections() {
  const { data: session, update } = useSession();
  const [status, setStatus] = React.useState<Status>("idle");
  const route = useRouter();

  React.useEffect(() => {
    if (session?.user?.githubId) {
      setStatus("connected");
    }
  }, [session?.user]);

  const handleConnect = async () => {
    setStatus("connecting");

    try {
      const result = await signIn("github", { redirect: false });

      if (result?.error) {
        console.error("Sign in error:", result.error);
        setStatus("idle");
        alert("Failed to connect GitHub. Please try again.");
      } else if (result?.ok) {
        await update();
        setStatus("connected");
      }
    } catch (error) {
      console.error("Connection error:", error);
      setStatus("idle");
    }
  };

  const getButtonText = () => {
    if (status === "connected") return "Connected ✓";
    if (status === "connecting") return "Connecting GitHub...";
    return "Connect GitHub";
  };

  const getButtonStyles = () => {
    const baseStyles = "min-w-48 px-6 py-3 rounded-md font-medium transition-colors flex items-center justify-center";
    
    if (status === "connected") {
      return `${baseStyles} bg-green-600/80 text-white cursor-not-allowed`;
    }
    if (status === "connecting") {
      return `${baseStyles} bg-muted text-muted-foreground cursor-not-allowed`;
    }
    return `${baseStyles} border border-border bg-card text-foreground hover:bg-muted`;
  };

  const handleContinue = async () => {
    route.push("/dashboard");
  };

  if (!session) {
    return (
      <div className="w-full flex items-center justify-center p-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col items-center gap-4">
        <button
          disabled={status === "connecting" || status === "connected"}
          onClick={handleConnect}
          className={getButtonStyles()}
        >
          <FaGithub className="mr-2" />
          {getButtonText()}
        </button>
      </div>

      <div className="flex items-center justify-center">
        <button 
          disabled={status !== "connected"} 
          onClick={handleContinue}
          className={`min-w-48 px-6 py-3 rounded-md font-medium transition-colors ${
            status === "connected"
              ? "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer" 
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          {status === "connected" ? "Continue" : "Connect GitHub to continue"}
        </button>
      </div>
    </div>
  );
}