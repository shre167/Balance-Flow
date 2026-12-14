import React, { useState, useRef, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Music, Play, Pause, Volume2 } from 'lucide-react';

interface RelaxMusicPlayerProps {
  burnoutLevel?: 'Low' | 'Medium' | 'High';
}

export function RelaxMusicPlayer({ burnoutLevel = 'Low' }: RelaxMusicPlayerProps) {
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sample relaxing music tracks (using YouTube Audio Library free music)
  const musicTracks = {
    tamil: {
      name: 'Tamil Calm',
      // Using a royalty-free meditation music URL
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    english: {
      name: 'English Ambient',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    hindi: {
      name: 'Hindi Serenity',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    }
  };

  useEffect(() => {
    // Initialize audio element
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5;
    }

    // Cleanup
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlay = (language: 'tamil' | 'english' | 'hindi') => {
    if (!audioRef.current) return;

    // If same track is playing, pause it
    if (currentTrack === language && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    // Stop current track if different track selected
    if (currentTrack !== language) {
      audioRef.current.pause();
      audioRef.current.src = musicTracks[language].url;
    }

    // Play the track
    audioRef.current.play().catch(err => {
      console.log('Audio play failed:', err);
    });

    setCurrentTrack(language);
    setIsPlaying(true);
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentTrack(null);
    }
  };

  const getMotivationalMessage = () => {
    if (burnoutLevel === 'High') {
      return '🧘‍♀️ Take a short break. Listen & relax.';
    } else if (burnoutLevel === 'Medium') {
      return '🎧 Unwind with calming music.';
    }
    return '🎵 Stay refreshed with relaxing tunes.';
  };

  return (
    <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
      <div className="flex items-center gap-2 mb-4">
        <Music className="w-5 h-5 text-[#10B981]" />
        <h3 className="text-lg text-[#111827] dark:text-[#F9FAFB]">Relax & Refresh 🎧</h3>
      </div>

      {burnoutLevel && (
        <div className={`mb-4 p-3 rounded-lg ${
          burnoutLevel === 'High' 
            ? 'bg-[#FEF2F2] dark:bg-[#7F1D1D] border border-[#FCA5A5] dark:border-[#991B1B]' 
            : burnoutLevel === 'Medium'
            ? 'bg-[#FFFBEB] dark:bg-[#78350F] border border-[#FDE68A] dark:border-[#92400E]'
            : 'bg-[#ECFDF5] dark:bg-[#064E3B] border border-[#A7F3D0] dark:border-[#065F46]'
        }`}>
          <p className={`text-sm ${
            burnoutLevel === 'High' ? 'text-[#991B1B] dark:text-[#FCA5A5]' :
            burnoutLevel === 'Medium' ? 'text-[#92400E] dark:text-[#FDE68A]' :
            'text-[#065F46] dark:text-[#A7F3D0]'
          }`}>
            {getMotivationalMessage()}
          </p>
        </div>
      )}

      <div className="space-y-3 mb-4">
        {/* Tamil Music */}
        <button
          onClick={() => handlePlay('tamil')}
          className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
            currentTrack === 'tamil' && isPlaying
              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]'
              : 'border-[#E5E7EB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#111827] hover:border-[#10B981]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              currentTrack === 'tamil' && isPlaying
                ? 'bg-[#10B981]'
                : 'bg-[#E5E7EB] dark:bg-[#374151]'
            }`}>
              {currentTrack === 'tamil' && isPlaying ? (
                <Volume2 className="w-5 h-5 text-white animate-pulse" />
              ) : (
                <Music className="w-5 h-5 text-[#6B7280]" />
              )}
            </div>
            <div className="text-left">
              <p className="text-[#111827] dark:text-[#F9FAFB] font-medium">Tamil</p>
              <p className="text-xs text-[#6B7280]">Calming instrumental</p>
            </div>
          </div>
          {currentTrack === 'tamil' && isPlaying ? (
            <Pause className="w-5 h-5 text-[#10B981]" />
          ) : (
            <Play className="w-5 h-5 text-[#6B7280]" />
          )}
        </button>

        {/* English Music */}
        <button
          onClick={() => handlePlay('english')}
          className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
            currentTrack === 'english' && isPlaying
              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]'
              : 'border-[#E5E7EB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#111827] hover:border-[#10B981]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              currentTrack === 'english' && isPlaying
                ? 'bg-[#10B981]'
                : 'bg-[#E5E7EB] dark:bg-[#374151]'
            }`}>
              {currentTrack === 'english' && isPlaying ? (
                <Volume2 className="w-5 h-5 text-white animate-pulse" />
              ) : (
                <Music className="w-5 h-5 text-[#6B7280]" />
              )}
            </div>
            <div className="text-left">
              <p className="text-[#111827] dark:text-[#F9FAFB] font-medium">English</p>
              <p className="text-xs text-[#6B7280]">Ambient relaxation</p>
            </div>
          </div>
          {currentTrack === 'english' && isPlaying ? (
            <Pause className="w-5 h-5 text-[#10B981]" />
          ) : (
            <Play className="w-5 h-5 text-[#6B7280]" />
          )}
        </button>

        {/* Hindi Music */}
        <button
          onClick={() => handlePlay('hindi')}
          className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
            currentTrack === 'hindi' && isPlaying
              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]'
              : 'border-[#E5E7EB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#111827] hover:border-[#10B981]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              currentTrack === 'hindi' && isPlaying
                ? 'bg-[#10B981]'
                : 'bg-[#E5E7EB] dark:bg-[#374151]'
            }`}>
              {currentTrack === 'hindi' && isPlaying ? (
                <Volume2 className="w-5 h-5 text-white animate-pulse" />
              ) : (
                <Music className="w-5 h-5 text-[#6B7280]" />
              )}
            </div>
            <div className="text-left">
              <p className="text-[#111827] dark:text-[#F9FAFB] font-medium">Hindi</p>
              <p className="text-xs text-[#6B7280]">Peaceful meditation</p>
            </div>
          </div>
          {currentTrack === 'hindi' && isPlaying ? (
            <Pause className="w-5 h-5 text-[#10B981]" />
          ) : (
            <Play className="w-5 h-5 text-[#6B7280]" />
          )}
        </button>
      </div>

      {isPlaying && (
        <Button
          onClick={handleStop}
          variant="outline"
          className="w-full border-[#E5E7EB] dark:border-[#374151] text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D]"
        >
          Stop All Music
        </Button>
      )}

      {!isPlaying && (
        <p className="text-xs text-center text-[#6B7280] mt-2">
          Select a language to start relaxing music
        </p>
      )}
    </Card>
  );
}
