import React, { useState, useRef } from 'react';
import { X, Flame, Twitter, Linkedin, Facebook, MessageCircle, Link2, Download, Check, Loader2 } from 'lucide-react';

interface ShareModalProps {
  streak: {
    streakCount: number;
    currentScore: number;
    bestDays: number;
  };
  userName?: string| null;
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

      canvas.width = 1200;
      canvas.height = 630;

      // Dark premium background
      const bgGradient = ctx.createRadialGradient(600, 315, 0, 600, 315, 800);
      bgGradient.addColorStop(0, '#0f172a');
      bgGradient.addColorStop(0.5, '#0a0e1a');
      bgGradient.addColorStop(1, '#020617');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, 1200, 630);

      // Subtle grid pattern
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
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

      // Ambient glow spots
      const glow1 = ctx.createRadialGradient(200, 150, 0, 200, 150, 300);
      glow1.addColorStop(0, 'rgba(99, 102, 241, 0.15)');
      glow1.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, 1200, 630);

      const glow2 = ctx.createRadialGradient(1000, 480, 0, 1000, 480, 300);
      glow2.addColorStop(0, 'rgba(168, 85, 247, 0.15)');
      glow2.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, 1200, 630);

      // 3D Card setup
      const cardX = 100;
      const cardY = 60;
      const cardWidth = 1000;
      const cardHeight = 510;
      const radius = 24;

      // 3D shadow layers
      for (let i = 0; i < 8; i++) {
        const offset = i * 2;
        ctx.fillStyle = `rgba(0, 0, 0, ${0.1 - i * 0.01})`;
        ctx.beginPath();
        ctx.moveTo(cardX + radius + offset, cardY + offset);
        ctx.lineTo(cardX + cardWidth - radius + offset, cardY + offset);
        ctx.quadraticCurveTo(cardX + cardWidth + offset, cardY + offset, cardX + cardWidth + offset, cardY + radius + offset);
        ctx.lineTo(cardX + cardWidth + offset, cardY + cardHeight - radius + offset);
        ctx.quadraticCurveTo(cardX + cardWidth + offset, cardY + cardHeight + offset, cardX + cardWidth - radius + offset, cardY + cardHeight + offset);
        ctx.lineTo(cardX + radius + offset, cardY + cardHeight + offset);
        ctx.quadraticCurveTo(cardX + offset, cardY + cardHeight + offset, cardX + offset, cardY + cardHeight - radius + offset);
        ctx.lineTo(cardX + offset, cardY + radius + offset);
        ctx.quadraticCurveTo(cardX + offset, cardY + offset, cardX + radius + offset, cardY + offset);
        ctx.closePath();
        ctx.fill();
      }

      // Premium gradient card
      const cardGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
      cardGradient.addColorStop(0, 'rgba(13, 17, 23, 0.95)');      
      cardGradient.addColorStop(0.3, 'rgba(22, 27, 34, 0.95)');   
      cardGradient.addColorStop(0.6, 'rgba(33, 38, 45, 0.95)');    
      cardGradient.addColorStop(1, 'rgba(48, 54, 61, 0.95)');      
      
      ctx.fillStyle = cardGradient;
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

      // Glossy overlay
      const glossGradient = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardHeight / 2);
      glossGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
      glossGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glossGradient;
      ctx.beginPath();
      ctx.moveTo(cardX + radius, cardY);
      ctx.lineTo(cardX + cardWidth - radius, cardY);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + radius);
      ctx.lineTo(cardX + cardWidth, cardY + cardHeight / 2);
      ctx.lineTo(cardX, cardY + cardHeight / 2);
      ctx.lineTo(cardX, cardY + radius);
      ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY);
      ctx.closePath();
      ctx.fill();

      // Glowing border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 20;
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
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Logo and branding
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px sans-serif';
      ctx.drawImage(logo, 140, 90, 60, 60);
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('DevStreak', 195, 120);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText(`@${userName}`, 140, 155);

      // Main streak display
      const centerX = 600;
      const centerY = 300;

      ctx.font = '120px sans-serif';
      ctx.fillText('🔥', centerX - 210, centerY - 10);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 160px sans-serif';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 40;
      ctx.fillText(streak.streakCount.toString(), centerX - 30, centerY);
      ctx.shadowBlur = 0;

      ctx.font = 'bold 38px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillText('Day Streak', centerX - 30, centerY + 55);

      // Stats cards
      const statsY = 440;
      const statWidth = 280;
      const statHeight = 95;
      const statGap = 50;
      const statRadius = 16;

      const drawStatCard = (x: number, value: string, label: string) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath();
        ctx.moveTo(x + statRadius, statsY);
        ctx.lineTo(x + statWidth - statRadius, statsY);
        ctx.quadraticCurveTo(x + statWidth, statsY, x + statWidth, statsY + statRadius);
        ctx.lineTo(x + statWidth, statsY + statHeight - statRadius);
        ctx.quadraticCurveTo(x + statWidth, statsY + statHeight, x + statWidth - statRadius, statsY + statHeight);
        ctx.lineTo(x + statRadius, statsY + statHeight);
        ctx.quadraticCurveTo(x, statsY + statHeight, x, statsY + statHeight - statRadius);
        ctx.lineTo(x, statsY + statRadius);
        ctx.quadraticCurveTo(x, statsY, x + statRadius, statsY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 44px sans-serif';
        ctx.fillText(value, x + 18, statsY + 48);
        ctx.font = '16px sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillText(label, x + 18, statsY + 72);
      };

      drawStatCard(140, streak.currentScore.toString(), 'Total Points');
      drawStatCard(140 + statWidth + statGap, streak.bestDays.toString(), 'Best Streak');
      drawStatCard(140 + (statWidth + statGap) * 2, 'Top 5%', 'Ranking');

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
              <span className="font-semibold">💡 Pro tip:</span> On mobile, the image shares directly with text. On desktop, it downloads automatically for you to upload!
            </p>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};