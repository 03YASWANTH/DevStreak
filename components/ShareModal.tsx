import React, { useState, useRef } from "react";
import {
  X,
  Flame,
  Twitter,
  Linkedin,
  Facebook,
  MessageCircle,
  Link2,
  Download,
  Check,
  Loader2,
} from "lucide-react";
import html2canvas from "html2canvas";

interface ShareModalProps {
  streak: {
    streakCount: number;
    currentScore: number;
    bestDays: number;
  };
  userName?: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  streak,
  userName = "Developer",
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const generateImage = async (): Promise<Blob | null> => {
    if (!cardRef.current) return null;

    setGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
      });

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/png");
      });
    } catch (error) {
      console.error("Error generating image:", error);
      return null;
    } finally {
      setGenerating(false);
    }
  };

  const downloadImage = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareToTwitter = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File(
      [blob],
      `devstreak-${userName}-${streak.streakCount}days.png`,
      { type: "image/png" }
    );
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\n#DevStreak #CodingStreak #100DaysOfCode #CodeDaily`;

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          text: text,
          files: [file],
        });
        return;
      } catch (err) {
        console.log("Share cancelled or failed:", err);
      }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text
      )}`;
      window.open(tweetUrl, "_blank");
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToLinkedIn = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File(
      [blob],
      `devstreak-${userName}-${streak.streakCount}days.png`,
      { type: "image/png" }
    );
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total Points: ${streak.currentScore}\n🏆 Best Streak: ${streak.bestDays} days\n👤 ${userName}\n\nConsistency is key to growth! 💪\n\n#DevStreak #CodingStreak #DeveloperLife #ContinuousLearning`;

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          text: text,
          files: [file],
        });
        return;
      } catch (err) {
        console.log("Share cancelled or failed:", err);
      }
    }

    navigator.clipboard.writeText(text);

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open("https://www.linkedin.com/feed/", "_blank");
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToFacebook = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File(
      [blob],
      `devstreak-${userName}-${streak.streakCount}days.png`,
      { type: "image/png" }
    );
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points | 🏆 Best: ${streak.bestDays} days\n\n#DevStreak #CodingStreak #DeveloperLife`;

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          text: text,
          files: [file],
        });
        return;
      } catch (err) {
        console.log("Share cancelled or failed:", err);
      }
    }

    navigator.clipboard.writeText(text);

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open("https://www.facebook.com/", "_blank");
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToWhatsApp = async () => {
    const blob = await generateImage();
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\nCheck out my progress!`;
    const encodedText = encodeURIComponent(text);

    if (blob) {
      const file = new File(
        [blob],
        `devstreak-${userName}-${streak.streakCount}days.png`,
        { type: "image/png" }
      );

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            text: text,
            files: [file],
          });
          return;
        } catch (err) {
          console.log("Share cancelled or failed:", err);
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
      link.href = url;
      link.click();

      setTimeout(() => {
        window.open(`https://wa.me/?text=${encodedText}`, "_blank");
        URL.revokeObjectURL(url);
      }, 500);
    } else {
      window.open(`https://wa.me/?text=${encodedText}`, "_blank");
    }
  };

  const copyToClipboard = () => {
    const text = `🔥 ${streak.streakCount}-day coding streak | 📊 ${streak.currentScore} points earned | 🏆 Best: ${streak.bestDays} days | 👤 @${userName}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const joinDate = new Date();
  joinDate.setDate(joinDate.getDate() - streak.bestDays);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 dark:border-slate-700">
        <div className="relative h-48 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 dark:from-purple-700 dark:via-pink-600 dark:to-blue-700 p-6 overflow-hidden">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-4 right-4 w-9 h-9 bg-white/20 dark:bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 dark:hover:bg-white/20 transition-all duration-300 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10">
            <div className="flex items-center space-x-2 text-white/90 mb-4">
              <Flame className="w-6 h-6" />
              <span className="font-bold text-lg">DevStreak</span>
            </div>

            <div className="text-white">
              <div className="flex items-center space-x-3 mb-2">
                <Flame className="w-12 h-12" />
                <div className="text-6xl font-bold">{streak.streakCount}</div>
              </div>
              <div className="text-lg text-white/90 font-medium">
                Day Coding Streak
              </div>
              <div className="text-sm text-white/70 mt-1">@{userName}</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-500/10 dark:to-purple-600/10 rounded-xl border border-purple-200 dark:border-purple-500/20 shadow-sm">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                {streak.currentScore}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                Total Points
              </div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-500/10 dark:to-pink-600/10 rounded-xl border border-pink-200 dark:border-pink-500/20 shadow-sm">
              <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 mb-1">
                {streak.bestDays}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                Best Streak
              </div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-600/10 rounded-xl border border-blue-200 dark:border-blue-500/20 shadow-sm">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                Elite
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                Status
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              Share Your DevStreak Card
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Show off your coding consistency with a premium digital card!
            </p>
          </div>

          <div className="space-y-3 mb-5">
            <button
              onClick={copyToClipboard}
              className="w-full bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center space-x-2 shadow-sm border border-gray-200 dark:border-slate-700"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-5 h-5" />
                  <span>Copy Stats</span>
                </>
              )}
            </button>

            <button
              onClick={downloadImage}
              disabled={generating}
              className="w-full bg-gradient-to-r from-blue-400 to-blue-600 dark:from-purple-700 dark:to-pink-700 text-white py-3 rounded-xl font-medium hover:from-purple-500 hover:to-pink-500 dark:hover:from-purple-600 dark:hover:to-pink-600 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/30 dark:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed border border-purple-500/30"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Card...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Download DevStreak Card</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={shareToTwitter}
              disabled={generating}
              className="bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white py-3.5 rounded-xl font-medium transition-all flex flex-col items-center justify-center space-y-1.5 shadow-md disabled:opacity-50"
            >
              <Twitter className="w-5 h-5" />
              <span className="text-xs">Twitter</span>
            </button>

            <button
              onClick={shareToLinkedIn}
              disabled={generating}
              className="bg-[#0077B5] hover:bg-[#006399] text-white py-3.5 rounded-xl font-medium transition-all flex flex-col items-center justify-center space-y-1.5 shadow-md disabled:opacity-50"
            >
              <Linkedin className="w-5 h-5" />
              <span className="text-xs">LinkedIn</span>
            </button>

            <button
              onClick={shareToFacebook}
              disabled={generating}
              className="bg-[#1877F2] hover:bg-[#1665d8] text-white py-3.5 rounded-xl font-medium transition-all flex flex-col items-center justify-center space-y-1.5 shadow-md disabled:opacity-50"
            >
              <Facebook className="w-5 h-5" />
              <span className="text-xs">Facebook</span>
            </button>

            <button
              onClick={shareToWhatsApp}
              disabled={generating}
              className="bg-[#25D366] hover:bg-[#20ba5a] text-white py-3.5 rounded-xl font-medium transition-all flex flex-col items-center justify-center space-y-1.5 shadow-md disabled:opacity-50"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-xs">WhatsApp</span>
            </button>
          </div>

          <div className="mt-5 p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-500/10 dark:to-pink-500/10 rounded-xl border border-purple-200 dark:border-purple-500/20">
            <p className="text-xs text-purple-700 dark:text-purple-300">
              <span className="font-semibold">💳 Pro tip:</span> Your DevStreak
              card shows your coding journey in a premium digital format. Share
              it to inspire others!
            </p>
          </div>
        </div>
      </div>

      {/* Hidden card for image generation */}
      <div style={{ position: "fixed", left: "-9999px", top: "-9999px" }}>
        <div
          ref={cardRef}
          style={{
            position: "relative",
            width: "1200px",
            height: "750px",
            overflow: "hidden",
            background:
              "linear-gradient(135deg, rgb(10, 12, 20) 0%, rgb(20, 22, 34) 50%, rgb(16, 24, 39) 100%)",
          }}
        >
          {/* Grid pattern */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `
        linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)
      `,
              backgroundSize: "50px 50px",
            }}
          />

          {/* Gradient orbs */}
          <div
            style={{
              position: "absolute",
              top: "-200px",
              left: "-200px",
              width: "800px",
              height: "800px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, rgba(236, 72, 153, 0) 70%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-200px",
              right: "-200px",
              width: "800px",
              height: "800px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0) 70%)",
              pointerEvents: "none",
            }}
          />

          {/* Card with 3D effect */}
          <div
            style={{
              position: "absolute",
              left: "150px",
              top: "125px",
              width: "900px",
              height: "500px",
              borderRadius: "24px",
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.06) 50%, rgba(255, 255, 255, 0.10) 100%)",
              boxShadow:
                "0 32px 64px rgba(0, 0, 0, 0.6), 0 0 40px rgba(59, 130, 246, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 -1px 0 rgba(0, 0, 0, 0.25)",
              border: "1.5px solid rgba(148, 163, 184, 0.4)",
              overflow: "hidden",
              backdropFilter: "blur(12px)",
              transform: "perspective(1200px) rotateY(-2deg) rotateX(1deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Inner shadow for depth */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                boxShadow: "inset 0 2px 12px rgba(0, 0, 0, 0.15)",
                pointerEvents: "none",
                borderRadius: "24px",
              }}
            />

            {/* Holographic shine */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.15) 45%, rgba(255, 255, 255, 0.25) 50%, rgba(255, 255, 255, 0.15) 55%, transparent 100%)",
                pointerEvents: "none",
              }}
            />

            {/* DevStreak Logo - FIXED ALIGNMENT */}
            <div
              style={{
                position: "absolute",
                left: "60px",
                top: "48px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <img
                src="/Logo.png"
                alt="DevStreak"
                style={{ 
                  width: "48px", 
                  height: "48px",
                  display: "block"
                }}
              />
              <span
                style={{
                  color: "white",
                  fontWeight: 800,
                  fontSize: "40px",
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  letterSpacing: "-0.5px",
                  lineHeight: "1",
                }}
              >
                DevStreak
              </span>
            </div>

            {/* Chip */}
            <div
              style={{
                position: "absolute",
                left: "80px",
                top: "160px",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "60px",
                  borderRadius: "8px",
                  background:
                    "linear-gradient(135deg, rgb(255, 215, 0) 0%, rgb(255, 237, 78) 50%, rgb(255, 215, 0) 100%)",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "10px",
                    width: "60px",
                    height: "40px",
                    border: "2px solid rgb(212, 175, 55)",
                    borderRadius: "4px",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "20px",
                    top: "20px",
                    width: "40px",
                    height: "20px",
                    border: "2px solid rgb(212, 175, 55)",
                    borderRadius: "4px",
                  }}
                />
              </div>
            </div>

            {/* Card number */}
            <div
              style={{
                position: "absolute",
                left: "80px",
                top: "240px",
                color: "rgba(255, 255, 255, 0.85)",
                fontWeight: 700,
                fontSize: "42px",
                letterSpacing: "8px",
                fontFamily: '"SFMono-Regular", "Menlo", "Consolas", monospace',
                textShadow: "0 2px 6px rgba(0, 0, 0, 0.35)",
                zIndex: 5,
              }}
            >
              {String(streak.streakCount).padStart(4, "0")}{" "}
              {String(streak.currentScore).padStart(4, "0")}{" "}
              {String(streak.bestDays).padStart(4, "0")}{" "}
              {String(Math.floor(Math.random() * 10000)).padStart(4, "0")}
            </div>

            {/* Bottom section */}
            <div
              style={{
                position: "absolute",
                left: "80px",
                bottom: "115px",
                display: "flex",
                gap: "100px",
                zIndex: 10,
              }}
            >
              {/* Member Since */}
              <div>
                <div
                  style={{
                    color: "rgba(255, 255, 255, 0.6)",
                    fontSize: "13px",
                    marginBottom: "4px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    letterSpacing: "1px",
                  }}
                >
                  MEMBER SINCE
                </div>
                <div
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "20px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  {(joinDate.getMonth() + 1).toString().padStart(2, "0")}/
                  {joinDate.getFullYear()}
                </div>
              </div>

              {/* Streak Days */}
              <div>
                <div
                  style={{
                    color: "rgba(255, 255, 255, 0.6)",
                    fontSize: "13px",
                    marginBottom: "4px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    letterSpacing: "1px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  STREAK DAYS
                  <span style={{ fontSize: "16px" }}>🔥</span>
                </div>
                <div
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "20px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  {streak.streakCount}
                </div>
              </div>

              {/* Total Points */}
              <div>
                <div
                  style={{
                    color: "rgba(255, 255, 255, 0.6)",
                    fontSize: "13px",
                    marginBottom: "4px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    letterSpacing: "1px",
                  }}
                >
                  TOTAL POINTS
                </div>
                <div
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "20px",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  {streak.currentScore}
                </div>
              </div>
            </div>

            {/* Cardholder Name - FIXED ALIGNMENT */}
            <div
              style={{
                position: "absolute",
                left: "80px",
                bottom: "55px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                zIndex: 10,
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="white"
                style={{ opacity: 0.9, display: "block" }}
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              <span
                style={{
                  color: "white",
                  fontWeight: 700,
                  fontSize: "28px",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  letterSpacing: "0.2px",
                  lineHeight: "1",
                }}
              >
                {userName.toUpperCase()}
              </span>
            </div>

            {/* Network logo */}
            <div
              style={{
                position: "absolute",
                right: "100px",
                bottom: "50px",
                textAlign: "right",
              }}
            >
              <div
                style={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "16px",
                  lineHeight: "1.2",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                DEVELOPER
              </div>
              <div
                style={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "16px",
                  lineHeight: "1.2",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                NETWORK
              </div>
            </div>

            {/* Decorative circles */}
            <div
              style={{
                position: "absolute",
                right: "100px",
                top: "100px",
              }}
            >
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="30"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="1"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="40"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};