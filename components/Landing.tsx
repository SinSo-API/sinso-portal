import React from 'react';
import { useNavigate } from 'react-router-dom';
import RetroCard from './RetroCard';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12">
        <h1 className="retro-title text-7xl md:text-9xl font-bold tracking-tighter uppercase mb-4">
          SinSo_Portal
        </h1>
        <p className="text-xl md:text-2xl font-bold uppercase opacity-60 max-w-3xl mx-auto">
          The Ultimate Sinhala Song Database & Lyrics Archive
        </p>
        <div className="flex justify-center gap-4 pt-8">
          <div className="px-6 py-3 bg-[#a0c4ff] border-4 border-black neo-brutalism font-bold text-sm uppercase">
            5000+ SONGS
          </div>
          <div className="px-6 py-3 bg-[#fdffb6] border-4 border-black neo-brutalism font-bold text-sm uppercase">
            500+ ARTISTS
          </div>
          <div className="px-6 py-3 bg-[#caffbf] border-4 border-black neo-brutalism font-bold text-sm uppercase">
            FULL LYRICS
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        <RetroCard title="Suggest_Song" color="bg-[#ffd6ff]">
          <div className="space-y-6">
            <p className="font-bold text-sm leading-relaxed">
              Can't find a song? Contribute to our database by suggesting new songs with lyrics in both English and Sinhala.
            </p>
            <button 
              onClick={() => navigate('/suggest')}
              className="w-full py-4 bg-[#fdffb6] font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
            >
              ADD_SONG →
            </button>
          </div>
        </RetroCard>

        <RetroCard title="Admin_Panel" color="bg-[#ffadad]">
          <div className="space-y-6">
            <p className="font-bold text-sm leading-relaxed">
              Authorized personnel only. Review song suggestions, manage the database, and maintain data quality.
            </p>
            <button 
              onClick={() => navigate('/admin')}
              className="w-full py-4 bg-black text-white font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
            >
              ADMIN_LOGIN →
            </button>
          </div>
        </RetroCard>
      </div>

      {/* Info Section */}
      <div className="max-w-4xl mx-auto">
        <RetroCard title="About_SinSo" color="bg-[#caffbf]">
          <div className="space-y-4 font-bold text-sm leading-relaxed">
            <p>
              SinSo Portal is a comprehensive database dedicated to preserving and sharing Sinhala song lyrics. 
              Our mission is to create the most complete collection of Sri Lankan music with accurate lyrics in both 
              Sinhala Unicode and English transliteration.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div className="p-4 bg-white border-2 border-black">
                <div className="text-xs uppercase opacity-50 mb-1">CONTRIBUTE</div>
                <div className="text-lg">Community-driven content</div>
              </div>
              <div className="p-4 bg-white border-2 border-black">
                <div className="text-xs uppercase opacity-50 mb-1">UNICODE</div>
                <div className="text-lg">Proper Sinhala rendering</div>
              </div>
            </div>
          </div>
        </RetroCard>
      </div>
    </div>
  );
};

export default Landing;
