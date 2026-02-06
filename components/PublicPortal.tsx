
import React, { useState } from 'react';
import RetroCard from './RetroCard';
import { SuggestionCreateInput, MOCK_ARTISTS, Artist } from '../types';
import { API_BASE_URL } from '../config';

const PublicPortal: React.FC = () => {
  const [formData, setFormData] = useState<SuggestionCreateInput>({
    title: '',
    title_sinhala: '',
    artist: '',
    artist_sinhala: '',
    lyrics: '',
    lyrics_sinhala: '',
    year: undefined,
    duration: undefined,
    composer: '',
    lyricist: '',
  });
  const [submitterName, setSubmitterName] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusCheckId, setStatusCheckId] = useState('');
  const [statusResult, setStatusResult] = useState<any>(null);
  const [showArtistDropdown, setShowArtistDropdown] = useState(false);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loadingArtists, setLoadingArtists] = useState(false);

  // Validate Sinhala Unicode input (U+0D80 to U+0DFF)
  const isSinhalaUnicode = (text: string): boolean => {
    if (!text.trim()) return true; // Empty is valid
    // Allow Sinhala Unicode characters (U+0D80-U+0DFF), spaces, newlines, and common punctuation
    const sinhalaRegex = /^[\u0D80-\u0DFF\s\n\r.,!?;:'"()\-]+$/;
    return sinhalaRegex.test(text);
  };

  // Fetch artists from API when dropdown is opened
  React.useEffect(() => {
    const fetchArtists = async () => {
      if (!showArtistDropdown || artists.length > 0) return;
      
      setLoadingArtists(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/artists?limit=1000`);
        console.log('Fetching artists, response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Artists API response:', data);
          console.log('Number of artists:', data.data?.length || 0);
          
          // Transform API artist format to match frontend Artist type
          const transformedArtists = (data.data || []).map((artist: any) => ({
            id: artist.ArtistID || artist.ID?.toString() || '',
            name: artist.ArtistName || artist.name || '',
            name_sinhala: artist.ArtistNameSinhala || artist.name_sinhala || ''
          }));
          
          setArtists(transformedArtists);
        } else {
          console.error('Failed to fetch artists, status:', response.status);
          // Fallback to mock data
          setArtists(MOCK_ARTISTS);
        }
      } catch (error) {
        console.error('Failed to fetch artists:', error);
        setArtists(MOCK_ARTISTS);
      } finally {
        setLoadingArtists(false);
      }
    };

    fetchArtists();
  }, [showArtistDropdown]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Validate Sinhala Unicode fields
    if ((name === 'title_sinhala' || name === 'artist_sinhala' || name === 'lyrics_sinhala') && value) {
      if (!isSinhalaUnicode(value)) {
        // Reject non-Unicode Sinhala input
        return;
      }
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Show dropdown when user types in artist field
    if (name === 'artist' && value.length > 0) {
      setShowArtistDropdown(true);
    }
  };

  const handleArtistSelect = (artist: Artist) => {
    setFormData(prev => ({
      ...prev,
      artist: artist.name,
      artist_sinhala: artist.name_sinhala
    }));
    setShowArtistDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        submitter_name: submitterName || undefined,
        submitter_email: submitterEmail || undefined,
      };
      
      const response = await fetch(`${API_BASE_URL}/api/v1/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Submission failed');
      }

      const data = await response.json();
      console.log('Suggestion submission response:', data);
      
      // Extract suggestion ID from response
      const suggestionId = data.data?.suggestion_id || data.data?.id || 'N/A';
      const suggestionTitle = data.data?.title || formData.title;
      
      setSuccessMsg(`✓ SUGGESTION SUBMITTED SUCCESSFULLY!\n\nYour suggestion "${suggestionTitle}" has been added to the queue.\n\nTRACKING ID: ${suggestionId}\nSTATUS: ${data.data?.status || 'pending'}\n\nPlease save this ID to check your suggestion status later.`);
      
      setFormData({
        title: '', title_sinhala: '',
        artist: '', artist_sinhala: '',
        lyrics: '', lyrics_sinhala: '',
      });
    } catch (err) {
      console.error('Submission error:', err);
      setErrorMsg(`ERROR: ${err instanceof Error ? err.message : 'SUBMISSION_FAILED'}`);
    } finally {
      setLoading(false);
    }
  };

  const checkStatus = async () => {
    if (!statusCheckId) return;
    setLoading(true);
    setStatusResult(null);
    setErrorMsg('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/suggestions/${statusCheckId}/status`);
      console.log('Status check response:', response.status);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Suggestion not found. Please check the ID.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch status');
      }

      const result = await response.json();
      console.log('Status check data:', result);
      setStatusResult(result.data);
    } catch (err) {
      console.error('Status check error:', err);
      setErrorMsg(`ERROR: ${err instanceof Error ? err.message : 'STATUS_CHECK_FAILED'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Suggestion Form */}
      <div className="lg:col-span-8">
        <RetroCard title="New_Suggestion" color="bg-[#9bf6ff]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Title (English)</label>
                <input 
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="e.g. Sanda Tharu Mal"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Title (Sinhala)</label>
                <input 
                  required
                  name="title_sinhala"
                  value={formData.title_sinhala}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="සඳ තරු මල්"
                />
                <span className="text-[10px] font-bold uppercase opacity-40">Unicode Sinhala only</span>
              </div>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2 relative">
                <label className="font-bold text-sm uppercase tracking-widest flex justify-between">
                  Artist (English)
                  <button 
                    type="button" 
                    onClick={() => setShowArtistDropdown(!showArtistDropdown)}
                    className="text-[10px] bg-black text-white px-2 py-0.5 neo-brutalism-sm hover:bg-gray-800"
                  >
                    {showArtistDropdown ? 'CLOSE' : 'SELECT_EXISTING'}
                  </button>
                </label>
                <input 
                  required
                  name="artist"
                  value={formData.artist}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="e.g. Nanda Malani"
                />
                
                {showArtistDropdown && (
                  <div className="absolute top-full left-0 right-0 z-10 mt-2 bg-white border-4 border-black neo-brutalism-sm max-h-60 overflow-y-auto">
                    {loadingArtists ? (
                      <div className="p-6 text-center">
                        <div className="inline-block w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-2 font-bold uppercase text-xs">Loading artists...</p>
                      </div>
                    ) : (() => {
                      // Filter artists based on search query
                      const searchQuery = formData.artist.toLowerCase();
                      const filteredArtists = artists.filter(artist => 
                        artist.name.toLowerCase().includes(searchQuery) || 
                        artist.name_sinhala.includes(formData.artist)
                      );
                      
                      return filteredArtists.length === 0 ? (
                        <div className="p-6 text-center font-bold uppercase text-xs opacity-50">
                          No artists found
                        </div>
                      ) : (
                        filteredArtists.map(artist => (
                          <button
                            key={artist.id}
                            type="button"
                            onClick={() => handleArtistSelect(artist)}
                            className="w-full text-left p-3 hover:bg-[#fdffb6] border-b-2 border-black last:border-b-0 font-bold text-sm"
                          >
                            <div className="flex justify-between">
                              <span>{artist.name}</span>
                              <span className="opacity-50 text-[10px]">{artist.name_sinhala}</span>
                            </div>
                          </button>
                        ))
                      );
                    })()}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Artist (Sinhala)</label>
                <input 
                  required
                  name="artist_sinhala"
                  value={formData.artist_sinhala}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="නන්දා මාලනී"
                />
                <span className="text-[10px] font-bold uppercase opacity-40">Unicode Sinhala only</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Year (Optional)</label>
                <input 
                  type="number"
                  name="year"
                  value={formData.year || ''}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="e.g. 2020"
                  min="1900"
                  max="2100"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Duration (seconds, Optional)</label>
                <input 
                  type="number"
                  name="duration"
                  value={formData.duration || ''}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="e.g. 240"
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Composer (Optional)</label>
                <input 
                  name="composer"
                  value={formData.composer || ''}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="Composer name"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm uppercase tracking-widest">Lyricist (Optional)</label>
                <input 
                  name="lyricist"
                  value={formData.lyricist || ''}
                  onChange={handleInputChange}
                  className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                  placeholder="Lyricist name"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm uppercase tracking-widest">Lyrics (English/Trans)</label>
              <textarea 
                required
                name="lyrics"
                rows={4}
                value={formData.lyrics}
                onChange={handleInputChange}
                className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm uppercase tracking-widest">Lyrics (Sinhala)</label>
              <textarea 
                required
                name="lyrics_sinhala"
                rows={4}
                value={formData.lyrics_sinhala}
                onChange={handleInputChange}
                className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
              />
              <span className="text-[10px] font-bold uppercase opacity-40">Unicode Sinhala only - Legacy fonts not supported</span>
            </div>

            <div className="border-t-4 border-black pt-6 mt-6">
              <h3 className="font-bold text-lg uppercase mb-4 opacity-70">Your Contact Info (Optional)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-sm uppercase tracking-widest">Your Name</label>
                  <input 
                    name="submitter_name"
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                    placeholder="Your name"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-sm uppercase tracking-widest">Your Email</label>
                  <input 
                    type="email"
                    name="submitter_email"
                    value={submitterEmail}
                    onChange={(e) => setSubmitterEmail(e.target.value)}
                    className="p-3 border-4 border-black bg-white focus:bg-yellow-50 outline-none neo-brutalism-sm"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>
              <p className="text-xs font-bold uppercase opacity-40 mt-2">We may contact you if we need clarification</p>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-[#fdffb6] font-bold text-2xl uppercase border-4 border-black neo-brutalism-hover neo-brutalism-active disabled:opacity-50"
            >
              {loading ? 'SENDING_PROTOCOL...' : 'SUBMIT_DATA'}
            </button>
            
            {successMsg && (
              <div className="p-6 bg-green-400 border-4 border-black neo-brutalism">
                <div className="font-bold text-lg uppercase mb-4 text-center">✓ SUCCESS</div>
                <div className="font-bold text-sm whitespace-pre-line leading-relaxed">{successMsg}</div>
              </div>
            )}
            {errorMsg && <div className="p-4 bg-red-400 text-white border-4 border-black font-bold text-center uppercase">{errorMsg}</div>}
          </form>
        </RetroCard>
      </div>

      {/* Sidebars */}
      <div className="lg:col-span-4 space-y-10">
        <RetroCard title="Track_Status" color="bg-[#ffd6ff]">
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="font-bold text-xs uppercase opacity-70">Enter Reference ID</label>
              <input 
                value={statusCheckId}
                onChange={(e) => setStatusCheckId(e.target.value)}
                className="w-full p-3 border-4 border-black bg-white neo-brutalism-sm outline-none"
                placeholder="ID: 0000"
              />
            </div>
            <button 
              onClick={checkStatus}
              className="w-full py-3 bg-[#bdb2ff] font-bold border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
            >
              FIND_RECORD
            </button>
            
            {statusResult && (
              <div className="mt-6 p-6 bg-white border-4 border-black neo-brutalism animate-in slide-in-from-top duration-300">
                <div className="flex justify-between items-center border-b-4 border-black pb-3 mb-4">
                  <span className="font-bold text-sm uppercase">Suggestion #{statusResult.id}</span>
                  <span className={`px-3 py-1 border-2 border-black font-bold uppercase text-xs ${
                    statusResult.status === 'pending' ? 'bg-yellow-300' : 
                    statusResult.status === 'approved' ? 'bg-green-400' : 'bg-red-400'
                  }`}>
                    {statusResult.status}
                  </span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs uppercase opacity-50 font-bold mb-1">Song Title</div>
                    <div className="text-lg font-bold leading-tight">{statusResult.title}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase opacity-50 font-bold mb-1">Artist</div>
                    <div className="text-base font-bold">{statusResult.artist}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t-2 border-black">
                    <div>
                      <div className="text-[10px] uppercase opacity-50 font-bold mb-1">Submitted</div>
                      <div className="text-xs font-bold">{statusResult.created_at || statusResult.submitted_at || 'N/A'}</div>
                    </div>
                    {statusResult.reviewed_at && (
                      <div>
                        <div className="text-[10px] uppercase opacity-50 font-bold mb-1">Reviewed</div>
                        <div className="text-xs font-bold">{statusResult.reviewed_at}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </RetroCard>

        <RetroCard title="Protocol_01" color="bg-[#caffbf]">
          <ul className="space-y-4 font-bold text-sm uppercase">
            <li className="flex items-start gap-3">
              <span className="bg-black text-white px-1 leading-none">1</span>
              <span>Use standard Sinhala Unicode encoding.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-black text-white px-1 leading-none">2</span>
              <span>Ensure artist names are correct.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-black text-white px-1 leading-none">3</span>
              <span>All submissions are reviewed by staff.</span>
            </li>
          </ul>
        </RetroCard>
      </div>
    </div>
  );
};

export default PublicPortal;
