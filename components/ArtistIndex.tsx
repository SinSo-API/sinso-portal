
import React, { useState, useEffect } from 'react';
import RetroCard from './RetroCard';
import { MOCK_ARTISTS, Artist } from '../types';
import { API_BASE_URL } from '../config';

interface ArtistIndexProps {
  onBack: () => void;
}

const ArtistIndex: React.FC<ArtistIndexProps> = ({ onBack }) => {
  const [search, setSearch] = useState('');
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArtists = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/artists?limit=100`);
        if (response.ok) {
          const data = await response.json();
          setArtists(data.data || []);
        } else {
          // Fallback to mock data
          setArtists(MOCK_ARTISTS);
        }
      } catch (error) {
        console.error('Failed to fetch artists:', error);
        // Fallback to mock data
        setArtists(MOCK_ARTISTS);
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, []);

  const filteredArtists = artists.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.name_sinhala.includes(search)
  );

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <button 
            onClick={onBack}
            className="mb-4 text-xs font-bold uppercase bg-white border-2 border-black px-3 py-1 neo-brutalism-sm hover:bg-gray-100"
          >
            ← RETURN_HOME
          </button>
          <h2 className="retro-title text-6xl font-bold uppercase tracking-tight">Artist_Index</h2>
        </div>
        <div className="w-full md:w-80">
          <input 
            type="text"
            placeholder="FILTER_ARTISTS..."
            className="w-full p-4 border-4 border-black bg-white neo-brutalism-sm outline-none font-bold uppercase"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block w-16 h-16 border-8 border-black border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 font-bold uppercase text-2xl animate-pulse">LOADING_ARTISTS...</p>
        </div>
      ) : (
        <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredArtists.map(artist => (
          <div key={artist.id} className="neo-brutalism bg-[#fdffb6] p-6 hover:-translate-y-1 transition-transform group">
            <div className="w-16 h-16 bg-black text-white flex items-center justify-center border-4 border-black mb-4 neo-brutalism-sm group-hover:rotate-6 transition-transform">
              <span className="text-3xl font-bold retro-title">{artist.name.charAt(0)}</span>
            </div>
            <h3 className="text-2xl font-bold leading-none mb-1">{artist.name}</h3>
            <p className="font-bold text-lg mb-4 opacity-70">{artist.name_sinhala}</p>
            <p className="text-xs font-bold opacity-60 mb-6 line-clamp-2 uppercase leading-relaxed">
              {artist.bio}
            </p>
            <div className="pt-4 border-t-2 border-black flex justify-between items-center text-[10px] font-bold">
              <span>SONGS: {artist.songCount}</span>
              <button className="bg-black text-white px-2 py-0.5 hover:bg-gray-800">VIEW_ARCHIVE</button>
            </div>
          </div>
        ))}
      </div>

      {filteredArtists.length === 0 && (
        <div className="p-20 text-center border-8 border-black border-dotted bg-white/50">
          <p className="font-bold text-2xl uppercase opacity-40">Zero artists matching query</p>
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default ArtistIndex;
