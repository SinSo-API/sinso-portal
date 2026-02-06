
import React, { useState, useEffect } from 'react';
import RetroCard from './RetroCard';
import { Song, ALL_MOCK_SONGS } from '../types';
import { API_BASE_URL } from '../config';

interface LyricSheetProps {
  onBack: () => void;
}

const LyricSheet: React.FC<LyricSheetProps> = ({ onBack }) => {
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [lyrics, setLyrics] = useState<{ english: string; sinhala: string } | null>(null);
  const [loadingLyrics, setLoadingLyrics] = useState(false);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/songs?limit=100`);
        if (response.ok) {
          const data = await response.json();
          setSongs(data.data || []);
        } else {
          // Fallback to mock data
          setSongs(ALL_MOCK_SONGS);
        }
      } catch (error) {
        console.error('Failed to fetch songs:', error);
        // Fallback to mock data
        setSongs(ALL_MOCK_SONGS);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // Fetch lyrics when a song is selected
  useEffect(() => {
    const fetchLyrics = async () => {
      if (!selectedSong) {
        setLyrics(null);
        return;
      }

      // First check if lyrics are already in the song object
      if (selectedSong.Lyrics || selectedSong.LyricsSinhala) {
        setLyrics({
          english: selectedSong.Lyrics || "Lyrics not available for this entry.",
          sinhala: selectedSong.LyricsSinhala || "පද රචනය ලබාගත නොහැක."
        });
        return;
      }

      // If not in song object, try fetching from API
      // Convert SongID format (SNG-0000025) to LyricID format (LYR-0000025)
      const lyricId = selectedSong.SongID.replace('SNG-', 'LYR-');
      
      setLoadingLyrics(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/lyrics/${lyricId}`);
        console.log('Fetching lyrics for LyricID:', lyricId);
        
        if (response.ok) {
          const result = await response.json();
          console.log('Lyrics response:', result);
          
          // Extract lyrics from the API response structure
          const data = result.data || result;
          setLyrics({
            english: data.LyricContent || "Lyrics not available for this entry.",
            sinhala: data.LyricContentSinhala || "පද රචනය ලබාගත නොහැක."
          });
        } else {
          // API doesn't have lyrics, show default message
          setLyrics({
            english: "Lyrics not available for this entry.",
            sinhala: "පද රචනය ලබාගත නොහැක."
          });
        }
      } catch (error) {
        console.error('Failed to fetch lyrics:', error);
        setLyrics({
          english: "Lyrics not available for this entry.",
          sinhala: "පද රචනය ලබාගත නොහැක."
        });
      } finally {
        setLoadingLyrics(false);
      }
    };

    fetchLyrics();
  }, [selectedSong]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom duration-500 print:bg-white print:p-0 print:m-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
        <div>
          <button 
            onClick={onBack}
            className="mb-4 text-xs font-bold uppercase bg-white border-2 border-black px-3 py-1 neo-brutalism-sm hover:bg-gray-100"
          >
            ← RETURN_HOME
          </button>
          <h2 className="retro-title text-6xl font-bold uppercase tracking-tight">Lyric_Sheets</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Selector Sidebar */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          <RetroCard title="Selection_List" color="bg-[#9bf6ff]">
            {loading ? (
              <div className="text-center py-10">
                <div className="inline-block w-12 h-12 border-6 border-black border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 font-bold uppercase text-sm animate-pulse">LOADING...</p>
              </div>
            ) : (
            <div className="space-y-3">
              {songs.map(song => (
                <button
                  key={song.ID}
                  onClick={() => setSelectedSong(song)}
                  className={`w-full text-left p-4 border-4 border-black font-bold transition-all ${selectedSong?.ID === song.ID ? 'bg-black text-white translate-x-1 translate-y-1 shadow-none' : 'bg-white hover:bg-gray-50 neo-brutalism-sm'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-lg leading-tight">{song.SongName}</div>
                      <div className="text-xs opacity-60 uppercase">{song.ArtistID}</div>
                    </div>
                    <span className="text-[10px]">{song.ReleaseYear}</span>
                  </div>
                </button>
              ))}
            </div>
            )}
          </RetroCard>
        </div>

        {/* Lyric Sheet Display */}
        <div className="lg:col-span-8">
          {selectedSong ? (
            <div className="relative group">
              <div className="absolute top-4 right-4 print:hidden z-10 flex gap-2">
                <button 
                  onClick={handlePrint}
                  className="bg-black text-white px-4 py-2 text-xs font-bold uppercase neo-brutalism-sm hover:bg-gray-800"
                >
                  PRINT_DOCUMENT
                </button>
                <button 
                  onClick={() => setSelectedSong(null)}
                  className="bg-white border-2 border-black px-4 py-2 text-xs font-bold uppercase neo-brutalism-sm hover:bg-gray-100 md:hidden"
                >
                  CLOSE
                </button>
              </div>

              <div className="bg-white border-4 border-black p-8 md:p-16 neo-brutalism shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)] min-h-[800px] print:shadow-none print:border-none print:p-0">
                <div className="border-b-4 border-black pb-8 mb-12 flex justify-between items-end">
                  <div className="space-y-2">
                    <h3 className="retro-title text-6xl font-bold uppercase leading-none">{selectedSong.SongName}</h3>
                    <p className="text-4xl font-bold opacity-70">{selectedSong.SongNameSinhala}</p>
                    <div className="pt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs font-bold uppercase tracking-widest">
                      <div><span className="opacity-40">Artist:</span> {selectedSong.ArtistID}</div>
                      <div><span className="opacity-40">Composer:</span> {selectedSong.Composer}</div>
                      <div><span className="opacity-40">Lyricist:</span> {selectedSong.Lyricist}</div>
                    </div>
                  </div>
                  <div className="hidden md:block text-right">
                    <div className="text-xs font-bold uppercase opacity-40">Archive ID</div>
                    <div className="text-3xl font-bold retro-title">#{selectedSong.SongID}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                  <div className="space-y-8">
                    <h4 className="text-xs font-bold uppercase bg-black text-white px-2 py-0.5 inline-block">Transliterated_Lyrics</h4>
                    {loadingLyrics ? (
                      <div className="text-center py-10">
                        <div className="inline-block w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 font-bold uppercase text-xs animate-pulse">Loading lyrics...</p>
                      </div>
                    ) : (
                      <pre className="whitespace-pre-wrap font-bold text-lg leading-relaxed font-mono">
                        {lyrics?.english || "Lyrics not available for this entry."}
                      </pre>
                    )}
                  </div>
                  <div className="space-y-8">
                    <h4 className="text-xs font-bold uppercase bg-black text-white px-2 py-0.5 inline-block">Sinhala_Lyrics</h4>
                    {loadingLyrics ? (
                      <div className="text-center py-10">
                        <div className="inline-block w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 font-bold uppercase text-xs animate-pulse">Loading lyrics...</p>
                      </div>
                    ) : (
                      <pre className="whitespace-pre-wrap font-bold text-2xl leading-loose">
                        {lyrics?.sinhala || "පද රචනය ලබාගත නොහැක."}
                      </pre>
                    )}
                  </div>
                </div>

                <div className="mt-24 pt-8 border-t-2 border-black border-dotted flex justify-between items-center text-[10px] font-bold uppercase opacity-40">
                  <span>© SinSo Portal Database Index // {selectedSong.ReleaseYear}</span>
                  <span>System_Ref: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] border-8 border-black border-dotted bg-white/30 flex items-center justify-center p-12 text-center">
              <div>
                <svg className="w-20 h-20 mx-auto mb-6 opacity-20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                </svg>
                <h3 className="text-3xl font-bold retro-title uppercase opacity-40">Select a record to view lyrics</h3>
                <p className="font-bold uppercase text-xs opacity-30 mt-2">Historical documents from the Sinhala music archive</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LyricSheet;
