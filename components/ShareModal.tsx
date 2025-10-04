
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

      // Set canvas size (optimized for social media)
      canvas.width = 1200;
      canvas.height = 630;

      // Dark gradient background
      const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
      gradient.addColorStop(0, '#0f172a');
      gradient.addColorStop(0.5, '#1e293b');
      gradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 630);

      // Add subtle grid pattern
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 1200; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 630);
        ctx.stroke();
      }
      for (let i = 0; i < 630; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(1200, i);
        ctx.stroke();
      }

      // Add decorative elements
      ctx.fillStyle = 'rgba(251, 146, 60, 0.05)';
      ctx.beginPath();
      ctx.arc(150, 120, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(1050, 500, 150, 0, Math.PI * 2);
      ctx.fill();

      // Draw logo
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('🔥', 60, 90);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('DevStreak', 110, 85);

      // Draw username
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '24px sans-serif';
      ctx.fillText(`@${userName}`, 60, 140);

      // Draw main flame icon (larger)
      ctx.font = '120px sans-serif';
      ctx.fillText('🔥', 60, 300);

      // Draw main streak number
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 140px sans-serif';
      ctx.fillText(streak.streakCount.toString(), 220, 300);

      // Draw "Day Streak" text
      ctx.font = 'bold 42px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Day Streak', 220, 360);

      // Draw stats cards with dark theme
      const startX = 60;
      const startY = 420;
      const cardWidth = 340;
      const cardHeight = 140;
      const gap = 30;

      // Card 1 - Total Points
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(startX, startY, cardWidth, cardHeight);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(startX, startY, cardWidth, cardHeight);
      
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText(streak.currentScore.toString(), startX + 30, startY + 70);
      ctx.font = '22px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText('Total Points', startX + 30, startY + 110);

      // Card 2 - Best Streak
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(startX + cardWidth + gap, startY, cardWidth, cardHeight);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.3)';
      ctx.strokeRect(startX + cardWidth + gap, startY, cardWidth, cardHeight);
      
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText(streak.bestDays.toString(), startX + cardWidth + gap + 30, startY + 70);
      ctx.font = '22px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText('Best Streak', startX + cardWidth + gap + 30, startY + 110);

      // Card 3 - Ranking
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(startX + (cardWidth + gap) * 2, startY, cardWidth, cardHeight);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.3)';
      ctx.strokeRect(startX + (cardWidth + gap) * 2, startY, cardWidth, cardHeight);
      
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText('Top 5%', startX + (cardWidth + gap) * 2 + 30, startY + 70);
      ctx.font = '22px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText('Ranking', startX + (cardWidth + gap) * 2 + 30, startY + 110);

      // Convert to blob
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-orange-500/20">
        <div className="relative h-48 bg-gradient-to-br from-orange-600 via-orange-500 to-orange-700 p-6 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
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
              <div className="text-lg text-orange-100 font-medium">Day Coding Streak</div>
              <div className="text-sm text-orange-200/70 mt-1">@{userName}</div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="text-center p-4 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-xl border border-orange-500/20">
              <div className="text-3xl font-bold text-orange-400 mb-1">
                {streak.currentScore}
              </div>
              <div className="text-xs text-gray-400 font-medium">Total Points</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20">
              <div className="text-3xl font-bold text-purple-400 mb-1">
                {streak.bestDays}
              </div>
              <div className="text-xs text-gray-400 font-medium">Best Streak</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20">
              <div className="text-3xl font-bold text-green-400 mb-1">Top 5%</div>
              <div className="text-xs text-gray-400 font-medium">Ranking</div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-bold text-white mb-1">Share Your Achievement</h3>
            <p className="text-sm text-gray-400">Generate a beautiful card and share it anywhere!</p>
          </div>

          <div className="space-y-3 mb-5">
            <button
              onClick={copyToClipboard}
              className="w-full bg-gradient-to-r from-gray-700 to-gray-800 text-white py-3 rounded-xl font-medium hover:from-gray-600 hover:to-gray-700 transition-all flex items-center justify-center space-x-2 shadow-lg border border-gray-600/30"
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
              className="w-full bg-gradient-to-r from-orange-600 to-orange-700 text-white py-3 rounded-xl font-medium hover:from-orange-500 hover:to-orange-600 transition-all flex items-center justify-center space-x-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed border border-orange-500/30"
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

          <div className="mt-5 p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
            <p className="text-xs text-orange-300">
              <span className="font-semibold">💡 Pro tip:</span> Click any platform to download your card and open the share page!
            </p>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

