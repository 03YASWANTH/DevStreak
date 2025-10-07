import React, { useState, useRef } from 'react';
import { X, Flame, Twitter, Linkedin, Facebook,Link2, Download, Check, Loader2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';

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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logo = new Image();
  logo.src = '/Logo.png'; 

  const generateImage = async (): Promise<Blob | null> => {
    if (!canvasRef.current) return null;

    setGenerating(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Card dimensions matching credit card ratio
      canvas.width = 1200;
      canvas.height = 750;

      // Dark premium background
      const bgGradient = ctx.createLinearGradient(0, 0, 1200, 750);
      bgGradient.addColorStop(0, '#0a0118');
      bgGradient.addColorStop(0.5, '#1a0b2e');
      bgGradient.addColorStop(1, '#16213e');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, 1200, 750);

      // Subtle grid pattern
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 1200; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 750);
        ctx.stroke();
      }
      for (let i = 0; i < 750; i += 50) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(1200, i);
        ctx.stroke();
      }

      // Ambient glow orbs
      const orb1 = ctx.createRadialGradient(200, 200, 0, 200, 200, 400);
      orb1.addColorStop(0, 'rgba(236, 72, 153, 0.3)');
      orb1.addColorStop(1, 'rgba(236, 72, 153, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, 1200, 750);

      const orb2 = ctx.createRadialGradient(1000, 550, 0, 1000, 550, 400);
      orb2.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
      orb2.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, 1200, 750);

      // Credit Card
      const cardX = 150;
      const cardY = 125;
      const cardWidth = 900;
      const cardHeight = 500;
      const cardRadius = 30;

      // Card shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 60;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 30;

      // Glass morphism card background
      const cardGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
      cardGradient.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      cardGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
      cardGradient.addColorStop(1, 'rgba(255, 255, 255, 0.08)');

      // Draw card shape
      ctx.fillStyle = cardGradient;
      ctx.beginPath();
      ctx.moveTo(cardX + cardRadius, cardY);
      ctx.lineTo(cardX + cardWidth - cardRadius, cardY);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + cardRadius);
      ctx.lineTo(cardX + cardWidth, cardY + cardHeight - cardRadius);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - cardRadius, cardY + cardHeight);
      ctx.lineTo(cardX + cardRadius, cardY + cardHeight);
      ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - cardRadius);
      ctx.lineTo(cardX, cardY + cardRadius);
      ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
      ctx.closePath();
      ctx.fill();

      // Backdrop blur effect
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fill();

      // GitHub logo watermark in background
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.font = '400px Arial';
      ctx.fillStyle = '#ffffff';
      // GitHub icon approximation using Octicon
      const githubIcon = '⬢';
      ctx.fillText(githubIcon, cardX + cardWidth - 380, cardY + cardHeight - 80);
      ctx.restore();

      // Card border with gradient
      const borderGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
      borderGradient.addColorStop(0, 'rgba(236, 72, 153, 0.6)');
      borderGradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.6)');
      borderGradient.addColorStop(1, 'rgba(147, 51, 234, 0.6)');
      
      ctx.strokeStyle = borderGradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + cardRadius, cardY);
      ctx.lineTo(cardX + cardWidth - cardRadius, cardY);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + cardRadius);
      ctx.lineTo(cardX + cardWidth, cardY + cardHeight - cardRadius);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - cardRadius, cardY + cardHeight);
      ctx.lineTo(cardX + cardRadius, cardY + cardHeight);
      ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - cardRadius);
      ctx.lineTo(cardX, cardY + cardRadius);
      ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
      ctx.closePath();
      ctx.stroke();

      // Holographic effect overlay
      const holoGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth * 0.7, cardY + cardHeight);
      holoGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      holoGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
      holoGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = holoGradient;
      ctx.fill();

      // DevStreak Logo and Name (Top Left)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.drawImage(logo, cardX + 60, cardY + 50, 45, 45);
      ctx.fillText('DevStreak', cardX + 120, cardY + 85);

      // Chip design (metallic look)
      const chipX = cardX + 80;
      const chipY = cardY + 160;
      const chipWidth = 80;
      const chipHeight = 60;
      
      // Chip gradient
      const chipGradient = ctx.createLinearGradient(chipX, chipY, chipX + chipWidth, chipY + chipHeight);
      chipGradient.addColorStop(0, '#ffd700');
      chipGradient.addColorStop(0.5, '#ffed4e');
      chipGradient.addColorStop(1, '#ffd700');
      
      ctx.fillStyle = chipGradient;
      ctx.fillRect(chipX, chipY, chipWidth, chipHeight);
      
      // Chip details
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.strokeRect(chipX + 10, chipY + 10, 60, 40);
      ctx.strokeRect(chipX + 20, chipY + 20, 40, 20);
      
      // Streak number (like card number)
      ctx.font = 'bold 54px "Courier New", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 10;
      ctx.letterSpacing = '8px';
      
      // Format streak data as card number
      const streakDisplay = `${String(streak.streakCount).padStart(4, '0')} ${String(streak.currentScore).padStart(4, '0')} ${String(streak.bestDays).padStart(4, '0')} ${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
      ctx.fillText(streakDisplay, cardX + 80, cardY + 320);
      
      ctx.shadowBlur = 0;

      // Labels and info (Bottom section)
      ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      
      // Member Since
      ctx.fillText('MEMBER SINCE', cardX + 80, cardY + 370);
      ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#ffffff';
      const joinDate = new Date();
      joinDate.setDate(joinDate.getDate() - streak.bestDays);
      ctx.fillText(`${(joinDate.getMonth() + 1).toString().padStart(2, '0')}/${joinDate.getFullYear()}`, cardX + 80, cardY + 395);
      
      // Valid Thru
      ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillText('STREAK DAYS', cardX + 250, cardY + 370);
      ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${streak.streakCount}`, cardX + 250, cardY + 395);
      
      // Total Points
      ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillText('TOTAL POINTS', cardX + 380, cardY + 370);
      ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${streak.currentScore}`, cardX + 380, cardY + 395);

      // Cardholder Name
      ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(userName.toUpperCase(), cardX + 80, cardY + 450);

      // Network logo area (right bottom)
      ctx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('DEVELOPER', cardX + cardWidth - 180, cardY + cardHeight - 60);
      ctx.fillText('NETWORK', cardX + cardWidth - 180, cardY + cardHeight - 40);

      // Decorative elements
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cardX + cardWidth - 100, cardY + 100, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cardX + cardWidth - 100, cardY + 100, 40, 0, Math.PI * 2);
      ctx.stroke();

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
              <FaWhatsapp className="w-5 h-5" />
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

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};