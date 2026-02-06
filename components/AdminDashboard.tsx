
import React, { useState, useEffect } from 'react';
import RetroCard from './RetroCard';
import { Suggestion, SuggestionStatus, AdminStats, Song, MOCK_ARTISTS, Artist } from '../types';
import { API_BASE_URL } from '../config';

type AdminTab = 'suggestions';

const AdminDashboard: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState<AdminTab>('suggestions');
  
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<'unknown' | 'healthy' | 'error'>('unknown');
  const [filter, setFilter] = useState<SuggestionStatus>(SuggestionStatus.PENDING);
  
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [viewingSuggestion, setViewingSuggestion] = useState<Suggestion | null>(null);

  // API helper function
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const headers = {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        setIsAuthenticated(false);
        throw new Error('Unauthorized - Invalid API key');
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status}`);
    }

    return response.json();
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Validate API key by checking health endpoint
      const response = await apiCall('/api/v1/admin/health');
      if (response.status === 'OK') {
        setIsAuthenticated(true);
        setApiHealth('healthy');
        await fetchInitialData();
      } else {
        throw new Error('Invalid API response');
      }
    } catch (err) {
      console.error('Authentication failed:', err);
      setError(err instanceof Error ? err.message : 'Authentication failed - Invalid API key');
      setIsAuthenticated(false);
      setApiHealth('error');
    } finally {
      setLoading(false);
    }
  };

  const checkApiHealth = async () => {
    try {
      const response = await apiCall('/api/v1/admin/health');
      setApiHealth(response.status === 'OK' ? 'healthy' : 'error');
    } catch (err) {
      console.error('Health check failed:', err);
      setApiHealth('error');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiCall('/api/v1/admin/stats');
      console.log('Stats API response:', response);
      console.log('Stats data:', response.data);
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    }
  };

  const fetchSuggestions = async (status: SuggestionStatus) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall(`/api/v1/admin/suggestions?status=${status}`);
      
      // Transform API response to match frontend structure
      const transformedData = (response.data || []).map((suggestion: any) => ({
        ...suggestion,
        title_sinhala: suggestion.songNameSinhala || suggestion.title_sinhala,
        artist_sinhala: suggestion.artistNameSinhala || suggestion.artist_sinhala,
        lyrics_sinhala: suggestion.lyricContentSinhala || suggestion.lyrics_sinhala,
      }));
      
      setSuggestions(transformedData);
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch suggestions');
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchInitialData = async () => {
    await Promise.all([
      fetchStats(),
      fetchSuggestions(filter),
    ]);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSuggestions(filter);
    }
  }, [filter, isAuthenticated]);

  const handleAction = async (id: number, action: 'approve' | 'reject' | 'delete', reason?: string) => {
    setLoading(true);
    setError(null);
    try {
      if (action === 'approve') {
        await apiCall(`/api/v1/admin/suggestions/${id}/approve`, {
          method: 'POST',
        });
      } else if (action === 'reject') {
        await apiCall(`/api/v1/admin/suggestions/${id}/reject`, {
          method: 'POST',
          body: JSON.stringify({ reason }),
        });
      } else if (action === 'delete') {
        await apiCall(`/api/v1/admin/suggestions/${id}`, {
          method: 'DELETE',
        });
      }
      
      // Remove from local state
      setSuggestions(prev => prev.filter(s => s.id !== id));
      setRejectingId(null);
      setRejectionReason('');
      
      // Refresh stats
      await fetchStats();
    } catch (err) {
      console.error(`Failed to ${action} suggestion:`, err);
      setError(err instanceof Error ? err.message : `Failed to ${action} suggestion`);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <RetroCard title="Access_Restricted" color="bg-[#ffadad]" className="w-full max-w-md">
          <form onSubmit={login} className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm uppercase tracking-widest">Admin Authorization Key</label>
              <input 
                type="password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="p-4 border-4 border-black bg-white outline-none neo-brutalism-sm focus:bg-yellow-50"
                placeholder="ENTER_KEY_HERE"
              />
            </div>
            
            {error && (
              <div className="p-4 bg-red-500 text-white border-4 border-black neo-brutalism-sm animate-in slide-in-from-top">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <span className="font-bold text-sm uppercase">{error}</span>
                </div>
              </div>
            )}
            
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-black text-white font-bold text-xl neo-brutalism-hover neo-brutalism-active border-4 border-black uppercase disabled:opacity-50"
            >
              {loading ? 'VERIFYING...' : 'LOG_IN'}
            </button>
            <div className="p-3 bg-yellow-100 border-2 border-black border-dashed text-[10px] text-center font-bold">
              WARNING: UNAUTHORIZED ACCESS ATTEMPTS ARE LOGGED
            </div>
          </form>
        </RetroCard>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Error Display */}
      {error && (
        <div className="p-4 bg-[#ffadad] border-4 border-black neo-brutalism-sm animate-in slide-in-from-top">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚠️</span>
              <span className="font-bold text-sm">{error}</span>
            </div>
            <button 
              onClick={() => setError(null)}
              className="px-3 py-1 bg-black text-white font-bold text-xs neo-brutalism-sm hover:bg-gray-800"
            >
              DISMISS
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col xl:flex-row gap-10">
        <div className="flex-1">
          {/* Main Content Area */}
          <RetroCard title="Suggestions_Queue" color="bg-[#a0c4ff]">
              <div className="flex flex-wrap gap-4 mb-8">
                {(Object.values(SuggestionStatus)).map(status => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-6 py-2 border-4 border-black font-bold uppercase text-xs transition-all ${filter === status ? 'bg-black text-white translate-x-1 translate-y-1 shadow-none' : 'bg-white hover:bg-gray-100 neo-brutalism-sm'}`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {loading && !rejectingId ? (
                <div className="p-20 text-center font-bold text-3xl animate-bounce">FETCHING_QUEUE...</div>
              ) : suggestions.length === 0 ? (
                <div className="p-20 text-center border-8 border-black border-dotted bg-white/50">
                  <p className="font-bold text-xl uppercase opacity-40">Zero items in current queue</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {suggestions.map(s => (
                    <div 
                      key={s.id} 
                      onClick={() => setViewingSuggestion(s)}
                      className="group bg-white border-4 border-black p-6 neo-brutalism-sm hover:bg-yellow-50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="bg-black text-white px-2 py-1 text-xs font-bold leading-none">#{s.id}</span>
                            <h3 className="font-bold text-lg tracking-tight truncate">{s.title} / {s.title_sinhala}</h3>
                          </div>
                          <div className="flex gap-3 items-center flex-wrap text-xs font-bold uppercase opacity-60">
                            <span>ARTIST: {s.artist}</span>
                            {s.year && <span>• YEAR: {s.year}</span>}
                            <span>• {new Date(s.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="text-xs font-bold uppercase bg-black text-white px-3 py-1">
                          CLICK TO REVIEW
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </RetroCard>
        </div>

        {/* Detailed View Modal */}
        {viewingSuggestion && (
          <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-4xl animate-in zoom-in-95 duration-200 my-8 max-h-[90vh] flex flex-col">
              <RetroCard title={`Suggestion #${viewingSuggestion.id} - Review`} color="bg-white">
                <div className="space-y-6 max-h-[calc(90vh-8rem)] overflow-y-auto pr-2">
                  {/* Title Section */}
                  <div className="border-4 border-black p-4 bg-[#a0c4ff]">
                    <div className="text-xs font-bold uppercase opacity-60 mb-1">Song Title</div>
                    <h3 className="font-bold text-3xl tracking-tight mb-2">{viewingSuggestion.title}</h3>
                    <p className="font-bold text-2xl opacity-70">{viewingSuggestion.title_sinhala}</p>
                  </div>

                  {/* Artist & Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-2 border-black p-4">
                      <div className="text-xs font-bold uppercase opacity-50 mb-1">Artist (English)</div>
                      <div className="font-bold text-xl">{viewingSuggestion.artist}</div>
                    </div>
                    <div className="border-2 border-black p-4">
                      <div className="text-xs font-bold uppercase opacity-50 mb-1">Artist (Sinhala)</div>
                      <div className="font-bold text-xl">{viewingSuggestion.artist_sinhala}</div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  {(viewingSuggestion.year || viewingSuggestion.duration || viewingSuggestion.composer || viewingSuggestion.lyricist) && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {viewingSuggestion.year && (
                        <div className="border-2 border-black p-3 bg-[#fdffb6]">
                          <div className="text-[10px] font-bold uppercase opacity-50">Year</div>
                          <div className="font-bold text-lg">{viewingSuggestion.year}</div>
                        </div>
                      )}
                      {viewingSuggestion.duration && (
                        <div className="border-2 border-black p-3 bg-[#a0c4ff]">
                          <div className="text-[10px] font-bold uppercase opacity-50">Duration</div>
                          <div className="font-bold text-lg">{Math.floor(viewingSuggestion.duration / 60)}:{(viewingSuggestion.duration % 60).toString().padStart(2, '0')}</div>
                        </div>
                      )}
                      {viewingSuggestion.composer && (
                        <div className="border-2 border-black p-3 bg-[#caffbf]">
                          <div className="text-[10px] font-bold uppercase opacity-50">Composer</div>
                          <div className="font-bold text-sm">{viewingSuggestion.composer}</div>
                        </div>
                      )}
                      {viewingSuggestion.lyricist && (
                        <div className="border-2 border-black p-3 bg-[#9bf6ff]">
                          <div className="text-[10px] font-bold uppercase opacity-50">Lyricist</div>
                          <div className="font-bold text-sm">{viewingSuggestion.lyricist}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Lyrics */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="border-4 border-black p-4">
                      <div className="text-xs font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-3">Lyrics (English/Transliteration)</div>
                      <div className="max-h-80 overflow-y-auto text-sm font-bold leading-relaxed whitespace-pre-wrap">
                        {viewingSuggestion.lyrics || 'No English lyrics provided'}
                      </div>
                    </div>
                    <div className="border-4 border-black p-4">
                      <div className="text-xs font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-3">පද (Sinhala)</div>
                      <div className="max-h-80 overflow-y-auto text-base font-bold leading-relaxed whitespace-pre-wrap">
                        {viewingSuggestion.lyrics_sinhala || 'පද රචනය ලබාගත නොහැක'}
                      </div>
                    </div>
                  </div>

                  {/* Submitter Info */}
                  {(viewingSuggestion.submitter_name || viewingSuggestion.submitter_email) && (
                    <div className="border-4 border-black p-4 bg-[#ffd6ff]">
                      <div className="text-xs font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-3">Submitter Contact</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {viewingSuggestion.submitter_name && (
                          <div>
                            <div className="text-[10px] font-bold uppercase opacity-50 mb-1">Name</div>
                            <div className="font-bold">{viewingSuggestion.submitter_name}</div>
                          </div>
                        )}
                        {viewingSuggestion.submitter_email && (
                          <div>
                            <div className="text-[10px] font-bold uppercase opacity-50 mb-1">Email</div>
                            <div className="font-bold break-all">{viewingSuggestion.submitter_email}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Submission Info */}
                  <div className="border-t-2 border-black pt-4 text-xs font-bold uppercase opacity-50">
                    Submitted: {new Date(viewingSuggestion.created_at).toLocaleString()} • Status: {viewingSuggestion.status}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-4 border-t-4 border-black">
                    <button 
                      disabled={loading}
                      onClick={() => {
                        handleAction(viewingSuggestion.id, 'approve');
                        setViewingSuggestion(null);
                      }}
                      className="flex-1 py-5 bg-[#caffbf] font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase disabled:opacity-50"
                    >
                      ✓ APPROVE
                    </button>
                    <button 
                      disabled={loading}
                      onClick={() => {
                        setRejectingId(viewingSuggestion.id);
                        setRejectionReason('');
                      }}
                      className="flex-1 py-5 bg-[#ffadad] font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase disabled:opacity-50"
                    >
                      ✗ REJECT
                    </button>
                    <button 
                      disabled={loading}
                      onClick={() => {
                        if (confirm(`Permanently delete suggestion #${viewingSuggestion.id}?`)) {
                          handleAction(viewingSuggestion.id, 'delete');
                          setViewingSuggestion(null);
                        }
                      }}
                      className="px-8 py-5 bg-black text-white font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase disabled:opacity-50"
                    >
                      DELETE
                    </button>
                    <button 
                      onClick={() => setViewingSuggestion(null)}
                      className="px-8 py-5 bg-white font-bold text-xl border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
                    >
                      CLOSE
                    </button>
                  </div>

                  {/* Reject Reason Form */}
                  {rejectingId === viewingSuggestion.id && (
                    <div className="border-4 border-black p-6 bg-[#ffadad] animate-in slide-in-from-top">
                      <label className="font-bold text-sm uppercase block mb-3">Rejection Reason (Optional)</label>
                      <textarea 
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Provide feedback..."
                        className="w-full p-4 border-4 border-black outline-none font-bold mb-4"
                        rows={3}
                      />
                      <div className="flex gap-4">
                        <button 
                          onClick={() => {
                            handleAction(viewingSuggestion.id, 'reject', rejectionReason);
                            setViewingSuggestion(null);
                          }}
                          className="flex-1 py-3 bg-black text-white font-bold border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
                        >
                          CONFIRM REJECT
                        </button>
                        <button 
                          onClick={() => {
                            setRejectingId(null);
                            setRejectionReason('');
                          }}
                          className="px-6 py-3 bg-white font-bold border-4 border-black neo-brutalism-hover neo-brutalism-active uppercase"
                        >
                          CANCEL
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </RetroCard>
            </div>
          </div>
        )}

        {/* Action Sidebar */}
        <div className="w-full xl:w-80 space-y-6">
          <RetroCard title="Console" color="bg-[#fdffb6]">
            <button 
              onClick={fetchInitialData}
              disabled={loading}
              className="w-full py-4 bg-white border-4 border-black font-bold neo-brutalism-hover neo-brutalism-active uppercase mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'SYNCING...' : 'SYNC_SYSTEM'}
            </button>
            
            <div className="space-y-4">
              <div className="p-3 bg-black text-white font-bold text-[10px] uppercase space-y-2">
                <div className="flex justify-between border-b border-white/20 pb-1">
                  <span>API_ENDPOINT</span>
                  <span className="text-green-400 truncate ml-2" title={API_BASE_URL}>{new URL(API_BASE_URL).hostname}</span>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-1">
                  <span>HEALTH_STATUS</span>
                  <span className={`${apiHealth === 'healthy' ? 'text-green-400' : apiHealth === 'error' ? 'text-red-400' : 'text-yellow-400'}`}>
                    {apiHealth === 'healthy' ? 'ONLINE' : apiHealth === 'error' ? 'ERROR' : 'CHECKING...'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-1">
                  <span>AUTH_STATUS</span>
                  <span className="text-blue-400">VERIFIED</span>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-1">
                  <span>CURRENT_TAB</span>
                  <span className="text-yellow-400">{currentTab.replace('-', '_').toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span>FILTER</span>
                  <span className="text-purple-400">{filter.toUpperCase()}</span>
                </div>
              </div>

              <div className="text-[10px] font-bold uppercase opacity-50 px-1 break-all">
                Connected as: ROOT_ADMIN
              </div>
            </div>
          </RetroCard>

          <button 
            onClick={() => {
              setIsAuthenticated(false);
              setApiKey('');
              setSuggestions([]);
              setStats(null);
              setError(null);
            }}
            className="w-full py-5 bg-white border-4 border-black font-bold text-xl neo-brutalism-hover neo-brutalism-active uppercase"
          >
            TERMINATE_SESSION
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
