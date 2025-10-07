import React, { useState, useRef } from 'react';
import { X, Flame, Twitter, Linkedin, Facebook, MessageCircle, Link2, Download, Check, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';

interface ShareModalProps {
  streak: {
    streakCount: number;
    currentScore: number;
    bestDays: number;
  };
  userName?: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ streak, userName = 'Developer', onClose }) => {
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
      });

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/png');
      });
    } catch (error) {
      console.error('Error generating image:', error);
      return null;
    } finally {
      setGenerating(false);
    }
  };

  const downloadImage = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareToTwitter = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File([blob], `devstreak-${userName}-${streak.streakCount}days.png`, { type: 'image/png' });
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\n#DevStreak #CodingStreak #100DaysOfCode #CodeDaily`;
    
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          text: text,
          files: [file]
        });
        return;
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    }
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();
    
    setTimeout(() => {
      const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(tweetUrl, '_blank');
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToLinkedIn = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File([blob], `devstreak-${userName}-${streak.streakCount}days.png`, { type: 'image/png' });
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total Points: ${streak.currentScore}\n🏆 Best Streak: ${streak.bestDays} days\n👤 ${userName}\n\nConsistency is key to growth! 💪\n\n#DevStreak #CodingStreak #DeveloperLife #ContinuousLearning`;

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          text: text,
          files: [file]
        });
        return;
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    }

    navigator.clipboard.writeText(text);
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open('https://www.linkedin.com/feed/', '_blank');
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToFacebook = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File([blob], `devstreak-${userName}-${streak.streakCount}days.png`, { type: 'image/png' });
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points | 🏆 Best: ${streak.bestDays} days\n\n#DevStreak #CodingStreak #DeveloperLife`;

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          text: text,
          files: [file]
        });
        return;
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    }

    navigator.clipboard.writeText(text);

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open('https://www.facebook.com/', '_blank');
      URL.revokeObjectURL(url);
    }, 500);
  };

  const shareToWhatsApp = async () => {
    const blob = await generateImage();
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\nCheck out my progress!`;
    const encodedText = encodeURIComponent(text);
    
    if (blob) {
      const file = new File([blob], `devstreak-${userName}-${streak.streakCount}days.png`, { type: 'image/png' });
      
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            text: text,
            files: [file]
          });
          return;
        } catch (err) {
          console.log('Share cancelled or failed:', err);
        }
      }
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
      link.href = url;
      link.click();
      
      setTimeout(() => {
        window.open(`https://wa.me/?text=${encodedText}`, '_blank');
        URL.revokeObjectURL(url);
      }, 500);
    } else {
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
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
        <div className="relative h-48 bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600 dark:from-purple-700 dark:via-pink-600 dark:to-blue-700 p-6 overflow-hidden">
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
              <div className="text-lg text-white/90 font-medium">Day Coding Streak</div>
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
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Total Points</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-500/10 dark:to-pink-600/10 rounded-xl border border-pink-200 dark:border-pink-500/20 shadow-sm">
              <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 mb-1">
                {streak.bestDays}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Best Streak</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-600/10 rounded-xl border border-blue-200 dark:border-blue-500/20 shadow-sm">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">Elite</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Status</div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Share Your DevStreak Card</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Show off your coding consistency with a premium digital card!</p>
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
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-700 dark:to-pink-700 text-white py-3 rounded-xl font-medium hover:from-purple-500 hover:to-pink-500 dark:hover:from-purple-600 dark:hover:to-pink-600 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/30 dark:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed border border-purple-500/30"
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
              <span className="font-semibold">💳 Pro tip:</span> Your DevStreak card shows your coding journey in a premium digital format. Share it to inspire others!
            </p>
          </div>
        </div>
      </div>

      {/* Hidden card for image generation */}
      <div className="fixed -left-[9999px] -top-[9999px]">
        <div
          ref={cardRef}
          className="relative w-[1200px] h-[750px] overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0a0118 0%, #1a0b2e 50%, #16213e 100%)',
          }}
        >
          {/* Grid pattern */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {/* Gradient orbs */}
          <div className="absolute top-0 left-0 w-[800px] h-[800px] rounded-full opacity-30"
               style={{
                 background: 'radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, rgba(236, 72, 153, 0) 70%)',
               }}
          />
          <div className="absolute bottom-0 right-0 w-[800px] h-[800px] rounded-full opacity-30"
               style={{
                 background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0) 70%)',
               }}
          />

          {/* Card */}
          <div className="absolute left-[150px] top-[125px] w-[900px] h-[500px] rounded-[30px] overflow-hidden"
               style={{
                 background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.08) 100%)',
                 backdropFilter: 'blur(10px)',
                 boxShadow: '0 30px 60px rgba(0, 0, 0, 0.5), inset 0 0 0 2px rgba(255, 255, 255, 0.1)',
                 border: '2px solid transparent',
                 backgroundClip: 'padding-box',
               }}
          >
            {/* Border gradient overlay */}
            <div className="absolute inset-0 rounded-[30px] pointer-events-none"
                 style={{
                   background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.6), rgba(59, 130, 246, 0.6), rgba(147, 51, 234, 0.6))',
                   WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                   WebkitMaskComposite: 'xor',
                   maskComposite: 'exclude',
                   padding: '2px',
                 }}
            />

            {/* Holographic shine */}
            <div className="absolute inset-0 opacity-20"
                 style={{
                   background: 'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%)',
                 }}
            />

            {/* DevStreak Logo */}
            <div className="absolute left-[60px] top-[50px] flex items-center gap-3">
              <img src="/Logo.png" alt="DevStreak" className="w-[45px] h-[45px]" />
              <span className="text-white font-bold text-[44px]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
                DevStreak
              </span>
            </div>

            {/* Chip */}
            <div className="absolute left-[80px] top-[160px]">
              <div className="w-[80px] h-[60px] rounded-lg relative"
                   style={{
                     background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%)',
                   }}
              >
                <div className="absolute left-[10px] top-[10px] w-[60px] h-[40px] border-2 border-[#d4af37] rounded" />
                <div className="absolute left-[20px] top-[20px] w-[40px] h-[20px] border-2 border-[#d4af37] rounded" />
              </div>
            </div>

            {/* Card number */}
            <div className="absolute left-[80px] top-[280px]">
              <div className="text-white font-bold text-[54px] tracking-[8px]" style={{ fontFamily: '"Courier New", monospace', textShadow: '0 4px 10px rgba(0, 0, 0, 0.5)' }}>
                {String(streak.streakCount).padStart(4, '0')} {String(streak.currentScore).padStart(4, '0')} {String(streak.bestDays).padStart(4, '0')} {String(Math.floor(Math.random() * 10000)).padStart(4, '0')}
              </div>
            </div>

            {/* Bottom section */}
            <div className="absolute left-[80px] bottom-[110px] flex gap-[120px]">
              {/* Member Since */}
              <div>
                <div className="text-white/60 text-[14px] mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  MEMBER SINCE
                </div>
                <div className="text-white font-bold text-[20px]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  {(joinDate.getMonth() + 1).toString().padStart(2, '0')}/{joinDate.getFullYear()}
                </div>
              </div>

              {/* Streak Days */}
              <div>
                <div className="text-white/60 text-[14px] mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  STREAK DAYS
                </div>
                <div className="text-white font-bold text-[20px]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  {streak.streakCount}
                </div>
              </div>

              {/* Total Points */}
              <div>
                <div className="text-white/60 text-[14px] mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  TOTAL POINTS
                </div>
                <div className="text-white font-bold text-[20px]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                  {streak.currentScore}
                </div>
              </div>
            </div>

            {/* Cardholder Name */}
            <div className="absolute left-[80px] bottom-[50px]">
              <div className="text-white font-bold text-[32px]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                {userName.toUpperCase()}
              </div>
            </div>

            {/* Network logo */}
            <div className="absolute right-[100px] bottom-[50px] text-right">
              <div className="text-white/80 text-[16px] leading-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                DEVELOPER
              </div>
              <div className="text-white/80 text-[16px] leading-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                NETWORK
              </div>
            </div>

            {/* Decorative circles */}
            <div className="absolute right-[100px] top-[100px]">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                <circle cx="40" cy="40" r="40" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};