
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RetroCard from './RetroCard';
import { Song, MOCK_ARTISTS, ALL_MOCK_SONGS, Artist } from '../types';
import { API_BASE_URL } from '../config';

const HomeLanding: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'SONGS' | 'ARTISTS' | 'LYRICS'>('SONGS');
  const [results, setResults] = useState<{ songs: Song[], artists: Artist[] }>({ songs: [], artists: [] });
  const [isSearching, setIsSearching] = useState(false);

  // API-based search with debouncing
  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults({ songs: [], artists: [] });
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        let songs: Song[] = [];
        let artists: Artist[] = [];

        // Build search URL with correct parameters based on filter
        let searchParam = '';
        if (activeFilter === 'SONGS') {
          searchParam = `title=${encodeURIComponent(searchQuery)}`;
        } else if (activeFilter === 'ARTISTS') {
          searchParam = `artist=${encodeURIComponent(searchQuery)}`;
        } else if (activeFilter === 'LYRICS') {
          searchParam = `lyrics=${encodeURIComponent(searchQuery)}`;
        }

        const searchUrl = `${API_BASE_URL}/api/v1/search?${searchParam}`;
        console.log('Searching:', searchUrl);
        
        const response = await fetch(searchUrl);
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Search results:', data);
          
          // Check if the search was successful
          if (data.success !== false) {
            // Extract songs and artists from the response
            songs = data.songs || data.results || data.data || [];
            artists = data.artists || [];
          }
        } else {
          console.error('Search failed with status:', response.status);
        }

        setResults({ songs, artists });
      } catch (error) {
        console.error('Search failed:', error);
        setResults({ songs: [], artists: [] });
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, activeFilter]);

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="text-center space-y-8 pt-8">
        <div className="inline-block px-4 py-2 bg-black text-white font-bold text-sm neo-brutalism-sm uppercase mb-4">
          SINHALA_SONGS_DATABASE // V1.1
        </div>
        <h2 className="retro-title text-7xl md:text-9xl font-bold tracking-tighter leading-none uppercase">
          Find Your <br/> <span className="text-[#a0c4ff]">Rhythm.</span>
        </h2>
        <p className="max-w-2xl mx-auto font-bold text-lg opacity-80 uppercase leading-relaxed">
          Access thousands of Sinhala lyrics, artist profiles, and musical arrangements. 
          The ultimate digital archive for Sri Lankan music history.
        </p>
      </section>

      {/* Search Interface */}
      <section className="max-w-4xl mx-auto">
        <div className="neo-brutalism bg-white p-2">
          <div className="flex flex-col md:flex-row border-4 border-black">
            <input 
              type="text"
              placeholder="SEARCH_BY_SONG_ARTIST_OR_LYRIC..."
              className="flex-1 p-6 text-2xl font-bold outline-none uppercase placeholder:opacity-30"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="bg-black text-white flex items-center justify-center p-6 md:w-24 border-t-4 md:border-t-0 md:border-l-4 border-black cursor-pointer hover:bg-gray-800 transition-colors">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mt-6 justify-center">
          {(['SONGS', 'ARTISTS', 'LYRICS'] as const).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-8 py-2 border-4 border-black font-bold uppercase transition-all neo-brutalism-sm ${activeFilter === f ? 'bg-[#bdb2ff] -translate-x-1 -translate-y-1 shadow-none' : 'bg-white hover:bg-gray-50'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      {/* Search Results */}
      <section className="max-w-6xl mx-auto">
        {isSearching ? (
          <div className="text-center py-20">
            <div className="inline-block w-16 h-16 border-8 border-black border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 font-bold uppercase text-2xl animate-pulse">QUERYING_DATABASE...</p>
          </div>
        ) : searchQuery && results.songs.length === 0 && results.artists.length === 0 ? (
          <RetroCard color="bg-[#ffadad]" className="text-center py-12">
            <h3 className="text-4xl font-bold retro-title uppercase mb-4">404_DATA_NOT_FOUND</h3>
            <p className="font-bold uppercase opacity-70 mb-8">No results found for "{searchQuery}". Why not help us grow?</p>
            <button 
              onClick={onNavigateToSuggest}
              className="px-10 py-4 bg-white border-4 border-black font-bold text-xl neo-brutalism-hover neo-brutalism-active uppercase"
            >
              SUGGEST_THIS_SONG
            </button>
          </RetroCard>
        ) : searchQuery ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.artists.map(artist => (
              <div key={artist.id} className="neo-brutalism bg-[#caffbf] p-6 hover:-translate-y-1 transition-transform cursor-pointer">
                <div className="text-[10px] font-bold bg-black text-white px-2 py-0.5 inline-block mb-2 uppercase">Artist_Profile</div>
                <h4 className="text-3xl font-bold retro-title leading-none mb-1">{artist.name}</h4>
                <p className="font-bold text-lg mb-4">{artist.name_sinhala}</p>
                <div className="pt-4 border-t-2 border-black flex justify-between items-center">
                   <span className="text-xs font-bold uppercase">Archive: 12_Songs</span>
                   <span className="text-xs bg-black text-white px-1">VIEW</span>
                </div>
              </div>
            ))}
            {results.songs.map(song => (
              <div key={song.ID} className="neo-brutalism bg-white p-6 hover:-translate-y-1 transition-transform cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <div className="text-[10px] font-bold bg-black text-white px-2 py-0.5 uppercase">Song_Data</div>
                  <span className="text-[10px] font-bold opacity-40">#{song.SongID}</span>
                </div>
                <h4 className="text-2xl font-bold leading-tight mb-1">{song.SongName}</h4>
                <p className="text-xl font-bold mb-4 opacity-70">{song.SongNameSinhala}</p>
                <div className="space-y-2 text-xs font-bold uppercase">
                  <div className="flex justify-between">
                    <span className="opacity-40">Artist:</span>
                    <span>{song.ArtistID}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-40">Year:</span>
                    <span>{song.ReleaseYear}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* Quick Access Grid */}
      <section className="max-w-xl mx-auto pb-10">
        <FeatureCard 
            title="Suggest_Song" 
            desc="Add new musical data to our community library." 
            color="bg-[#ffd6ff]" 
            btnText="CONTRIBUTE"
            onClick={() => navigate('/suggest')}
        />
      </section>
    </div>
  );
};

const FeatureCard: React.FC<{ title: string, desc: string, color: string, btnText: string, onClick?: () => void }> = ({ title, desc, color, btnText, onClick }) => (
  <div className={`neo-brutalism ${color} p-8 flex flex-col justify-between h-full`}>
    <div className="space-y-4">
        <h3 className="retro-title text-4xl font-bold uppercase tracking-tight">{title}</h3>
        <p className="font-bold text-sm leading-relaxed uppercase opacity-80">{desc}</p>
    </div>
    <button 
      onClick={() => {
        console.log('FeatureCard clicked:', title);
        onClick?.();
      }}
      className="mt-8 w-full py-3 bg-white border-4 border-black font-bold uppercase neo-brutalism-hover neo-brutalism-active text-xs"
    >
      {btnText}
    </button>
  </div>
);

export default HomeLanding;
