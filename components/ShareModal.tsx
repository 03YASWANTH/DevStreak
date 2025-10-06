import React, { useState, useRef } from 'react';
import { X, Flame, Twitter, Linkedin, Facebook, MessageCircle, Link2, Download, Check, Loader2 } from 'lucide-react';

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

  const generateImage = async (): Promise<string | null> => {
    if (!canvasRef.current) return null;

    setGenerating(true);
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Set canvas size
      canvas.width = 1200;
      canvas.height = 630;

      // Create vibrant mesh gradient background
      const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(0.3, '#764ba2');
      gradient.addColorStop(0.5, '#f093fb');
      gradient.addColorStop(0.7, '#4facfe');
      gradient.addColorStop(1, '#00f2fe');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 630);

      // Add gradient overlay for depth
      const overlay = ctx.createRadialGradient(600, 315, 0, 600, 315, 800);
      overlay.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      overlay.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, 1200, 630);

      // Add soft noise texture effect
      ctx.globalAlpha = 0.03;
      for (let i = 0; i < 5000; i++) {
        const x = Math.random() * 1200;
        const y = Math.random() * 630;
        ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000';
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;

      // Draw glass-morphism card
      const cardX = 80;
      const cardY = 80;
      const cardWidth = 1040;
      const cardHeight = 470;
      const radius = 32;

      // Card backdrop blur effect (simulated with gradient)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 20;
      ctx.beginPath();
      ctx.moveTo(cardX + radius, cardY);
      ctx.lineTo(cardX + cardWidth - radius, cardY);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + radius);
      ctx.lineTo(cardX + cardWidth, cardY + cardHeight - radius);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - radius, cardY + cardHeight);
      ctx.lineTo(cardX + radius, cardY + cardHeight);
      ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - radius);
      ctx.lineTo(cardX, cardY + radius);
      ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Card border with subtle glow
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw logo with icon
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('🔥', 120, 150);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('DevStreak', 170, 145);

      // Draw username with subtle styling
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.font = '20px sans-serif';
      ctx.fillText(`@${userName}`, 120, 185);

      // Main streak section - centered and prominent
      const centerX = 600;
      const centerY = 320;

      // Flame emoji
      ctx.font = '100px sans-serif';
      ctx.fillText('🔥', centerX - 180, centerY);

      // Streak number with glow
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 140px sans-serif';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 30;
      ctx.fillText(streak.streakCount.toString(), centerX - 30, centerY);
      ctx.shadowBlur = 0;

      // "Day Streak" text
      ctx.font = 'bold 36px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText('Day Streak', centerX - 30, centerY + 50);

      // Stats cards - glass morphism style
      const startX = 120;
      const startY = 410;
      const cardW = 300;
      const cardH = 100;
      const gap = 40;
      const cardRadius = 20;

      const drawGlassCard = (x: number, y: number) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(x + cardRadius, y);
        ctx.lineTo(x + cardW - cardRadius, y);
        ctx.quadraticCurveTo(x + cardW, y, x + cardW, y + cardRadius);
        ctx.lineTo(x + cardW, y + cardH - cardRadius);
        ctx.quadraticCurveTo(x + cardW, y + cardH, x + cardW - cardRadius, y + cardH);
        ctx.lineTo(x + cardRadius, y + cardH);
        ctx.quadraticCurveTo(x, y + cardH, x, y + cardH - cardRadius);
        ctx.lineTo(x, y + cardRadius);
        ctx.quadraticCurveTo(x, y, x + cardRadius, y);
        ctx.closePath();
        ctx.fill();

        // Border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      // Card 1 - Total Points
      drawGlassCard(startX, startY);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(streak.currentScore.toString(), startX + 20, startY + 48);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('Total Points', startX + 20, startY + 75);

      // Card 2 - Best Streak
      drawGlassCard(startX + cardW + gap, startY);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(streak.bestDays.toString(), startX + cardW + gap + 20, startY + 48);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('Best Streak', startX + cardW + gap + 20, startY + 75);

      // Card 3 - Ranking
      drawGlassCard(startX + (cardW + gap) * 2, startY);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('Top 5%', startX + (cardW + gap) * 2 + 20, startY + 48);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('Ranking', startX + (cardW + gap) * 2 + 20, startY + 75);

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            resolve(url);
          } else {
            resolve(null);
          }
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
    const url = await generateImage();
    if (!url) return;

    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareToTwitter = async () => {
    const url = await generateImage();
    if (!url) return;

    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\n#DevStreak #CodingStreak #100DaysOfCode #CodeDaily`;
    
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();
    
    setTimeout(() => {
      const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(tweetUrl, '_blank');
    }, 500);
    
    URL.revokeObjectURL(url);
  };

  const shareToLinkedIn = async () => {
    const url = await generateImage();
    if (!url) return;

    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total Points: ${streak.currentScore}\n🏆 Best Streak: ${streak.bestDays} days\n👤 ${userName}\n\nConsistency is key to growth! 💪\n\n#DevStreak #CodingStreak #DeveloperLife #ContinuousLearning`;

    navigator.clipboard.writeText(text);
    
    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open('https://www.linkedin.com/feed/', '_blank');
    }, 500);
    
    URL.revokeObjectURL(url);
  };

  const shareToFacebook = async () => {
    const url = await generateImage();
    if (!url) return;

    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points | 🏆 Best: ${streak.bestDays} days\n\n#DevStreak #CodingStreak #DeveloperLife`;

    navigator.clipboard.writeText(text);

    const link = document.createElement('a');
    link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
    link.href = url;
    link.click();

    setTimeout(() => {
      window.open('https://www.facebook.com/', '_blank');
    }, 500);
    
    URL.revokeObjectURL(url);
  };

  const shareToWhatsApp = async () => {
    const url = await generateImage();
    
    const text = `🔥 I've maintained a ${streak.streakCount}-day coding streak on DevStreak!\n\n📊 Total: ${streak.currentScore} points\n🏆 Best: ${streak.bestDays} days\n👤 @${userName}\n\nCheck out my progress!`;
    const encodedText = encodeURIComponent(text);
    
    if (url) {
      const link = document.createElement('a');
      link.download = `devstreak-${userName}-${streak.streakCount}days.png`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    }
    
    setTimeout(() => {
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    }, 500);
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
        <div className="relative h-48 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 dark:from-blue-700 dark:via-blue-600 dark:to-indigo-700 p-6 overflow-hidden">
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
              <div className="text-lg text-blue-100 dark:text-blue-200 font-medium">Day Coding Streak</div>
              <div className="text-sm text-blue-200/70 dark:text-blue-300/70 mt-1">@{userName}</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-600/10 rounded-xl border border-blue-200 dark:border-blue-500/20 shadow-sm dark:shadow-blue-500/5">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {streak.currentScore}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Total Points</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-500/10 dark:to-pink-500/10 rounded-xl border border-purple-200 dark:border-purple-500/20 shadow-sm dark:shadow-purple-500/5">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                {streak.bestDays}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Best Streak</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-500/10 dark:to-emerald-500/10 rounded-xl border border-green-200 dark:border-green-500/20 shadow-sm dark:shadow-green-500/5">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">Top 5%</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Ranking</div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Share Your Achievement</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Generate a beautiful card and share it anywhere!</p>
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
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-700 text-white py-3 rounded-xl font-medium hover:from-blue-500 hover:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-blue-500/30 dark:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed border border-blue-500/30 dark:border-blue-500/30"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Download Share Card</span>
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

          <div className="mt-5 p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl border border-blue-200 dark:border-blue-500/20">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <span className="font-semibold">💡 Pro tip:</span> Click any platform to download your card and open the share page!
            </p>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};