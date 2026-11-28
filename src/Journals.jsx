import './Journals.css';
import React, { useState, useEffect } from 'react';
import {
    BookOpen,
    Feather,
    ChevronRight,
    ChevronDown,
    CalendarDays,
    Info,
    Search,
    X,
    Trash2
} from 'lucide-react';
import { api } from './api';

function Journals() {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [loading, setLoading] = useState(false);

    const [journals, setJournals] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [showEchoInfo, setShowEchoInfo] = useState(false);
    const [searchName, setSearchName] = useState('');
    const [searchMood, setSearchMood] = useState('');
    const [searching, setSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [expandedJournals, setExpandedJournals] = useState({});

    const toggleJournal = (id) => {
        setExpandedJournals(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };
    const deleteJournal = async (id) => {
        try {
            await api.delete(`/journal/id/${id}`);

            setJournals(prev =>
                prev.filter(journal => journal.id !== id)
            );

        } catch (error) {
            console.error("Failed to delete journal:", error);
            alert("Failed to delete this echo. Please try again.");
        }
    };
    const searchJournals = async () => {
        if (!searchName.trim() && !searchMood) {
            console.error('Please enter a name or select a mood to search.');
            return;
        }

        try {
            setSearching(true);

            const response = await api.post('/journal/search', {
                name: searchName.trim() || null,
                mood: searchMood || null
            });

            setJournals(response.data);
            setHasSearched(true);

        } catch (error) {
            console.error('Search failed:', error);

        } finally {
            setSearching(false);
        }
    };
    const clearSearch = async () => {

        setSearchName('');
        setSearchMood('');
        setHasSearched(false);

        await fetchJournals();
    };

    // Fetch all saved journals
    const fetchJournals = async () => {
        try {
            const response = await api.get('/journal');
            setJournals(response.data);
        } catch (error) {
            console.error('Failed to fetch journals:', error);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchJournals();
    }, []);

    // Format journal date
    const formatDate = (date) => {
        if (!date) return '';

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Save journal
    const saveJournal = async () => {
        if (!title.trim() || !body.trim()) {
            console.error('Please enter both a title and journal content.');
            return;
        }

        try {
            setLoading(true);
            setSaveMessage('');
            setErrorMessage('');
            await api.post('/journal/create', {
                name: title.trim(),
                content: body.trim()
            });

            setTitle('');
            setBody('');

            await fetchJournals();

            setSaveMessage('Your echo has been preserved successfully!');
            setTimeout(() => {
                setSaveMessage('');
            }, 3000);
        } catch (error) {
            console.error('Failed to save journal:', error);
            setSaveMessage('');
            setErrorMessage(
                error.response?.data?.message ||
                'Failed to save your echo. Please try again.'
            );
            setTimeout(() => {
                setErrorMessage('');
            }, 3000);

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="page">
            <h1>
                Your <em>Echoes.</em>
            </h1>

            <p className="lead">
                Gather the moments, thoughts, and stories worth keeping.
            </p>
            <button
                className="echo-info-btn"
                onClick={() => setShowEchoInfo(!showEchoInfo)}
                aria-expanded={showEchoInfo}
            >
                <Info size={15} />
                What is an Echo?
                <ChevronDown
                    size={14}
                    style={{
                        transform: showEchoInfo ? 'rotate(180deg)' : 'rotate(0deg)'
                    }}
                />
            </button>

            {showEchoInfo && (
                <div className="echo-info">
                    <h3>A moment worth remembering.</h3>
                    <p>
                        An Echo is a moment that deserves to be remembered.
                        It could be a thought, a feeling, a memory, or even
                        a small moment from an ordinary day.
                        EchoInk gives these moments a place to live,
                        so you can revisit them whenever you wish.
                    </p>
                </div>
            )}

            {/* New Journal Editor */}
            <div className="editor">

                <div className="editor-head">
                    <span>
                        <BookOpen size={17} /> Capture an Echo
                    </span>

                    <span className="badge">
                        PERSONAL ENTRY
                    </span>
                </div>

                <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Give this echo a name..."
                    disabled={loading}
                />

                <textarea
                    value={body}
                    onChange={e => setBody(e.target.value)}
                    placeholder="Begin wherever you are. What is on your mind?"
                    disabled={loading}
                />

                <div className="editor-footer">
                    <button
                        className="primary"
                        onClick={saveJournal}
                        disabled={!title.trim() || !body.trim() || loading}
                    >
                        {loading ? 'Preserving...' : 'Preserve this Echo'}
                        {!loading && <ChevronRight size={15} />}
                    </button>
                </div>
                    {saveMessage && (
                    <p className="save-success">
                        {saveMessage}
                    </p>
                    )}
            </div>

            <div className="notice">
                <Feather size={16} />
                Your thoughts are yours to keep. EchoInk will
                automatically understand the sentiment behind your entries.
            </div>

            {/* Saved Journals */}
            <div className="saved-journals">
                <h2>Echoes from the <em>Past.</em></h2>
                <div className="echo-search">

                    <div className="search-input">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search your echoes by name..."
                            value={searchName}
                            onChange={e => setSearchName(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter') {
                                    searchJournals();
                                }
                            }}
                        />
                    </div>

                    <select
                        value={searchMood}
                        onChange={e => setSearchMood(e.target.value)}
                    >
                        <option value="">All moods</option>
                        <option value="HAPPY">Happy</option>
                        <option value="SAD">Sad</option>
                        <option value="ANGRY">Angry</option>
                        <option value="CALM">Calm</option>
                        <option value="STRESSED">Stressed</option>
                        <option value="ANXIOUS">Anxious</option>
                        <option value="GRATEFUL">Grateful</option>
                        <option value="HOPEFUL">Hopeful</option>
                        <option value="EXCITED">Excited</option>
                        <option value="LONELY">Lonely</option>
                        <option value="NEUTRAL">Neutral</option>
                    </select>

                    <button
                        className="primary search-button"
                        onClick={searchJournals}
                        disabled={(!searchName.trim() && !searchMood) || searching}
                    >
                        <Search size={15} />
                        {searching ? 'Searching...' : 'Search'}
                    </button>

                    {hasSearched && (
                        <button
                            className="clear-search"
                            onClick={clearSearch}
                            title="Clear search"
                        >
                            <X size={17} />
                            Clear
                        </button>
                    )}

                </div>
            
                {fetching ? (
                    <p>Loading your journals...</p>
                
                ) : journals.length === 0 ? (
                    <div className="empty-echoes">
                        <h3>
                            {hasSearched
                                ? 'No echoes found.'
                                : 'A quiet space for your memories.'}
                        </h3>

                        <p>
                            {hasSearched
                                ? 'Try searching with a different name or mood.'
                                : 'Your first echo is waiting to be written.'}
                        </p>
                    </div>

                ) : (
                    <div className="journal-list">

                        {journals.map((journal, index) => {
                            const isExpanded = !!expandedJournals[index];

                            return (
                                <div
                                    className="journal-card"
                                    key={index}
                                >
                                    <div className="journal-card-header">
                                        <div>
                                            <h3>{journal.name}</h3>

                                            <span className="journal-date">
                                                <CalendarDays size={14} />
                                                {formatDate(journal.date)}
                                            </span>
                                        </div>

                                        <span className={`badge mood-${journal.mood?.toLowerCase() || 'neutral'}`}>
                                            {journal.mood || 'NEUTRAL'}
                                        </span>
                                    </div>

                                    <p className={isExpanded ? 'journal-content expanded' : 'journal-content'}>
                                        {journal.content}
                                    </p>
                                    <div className="journal-actions">
                                        <button
                                            className="read-more"
                                            onClick={() =>
                                                setExpandedJournals(prev => ({
                                                    ...prev,
                                                    [index]: !prev[index]
                                                }))
                                            }
                                        >
                                            {isExpanded ? 'Show less' : 'Read full entry'}

                                            <ChevronDown
                                                size={15}
                                                style={{
                                                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
                                                }}
                                            />
                                        </button>
                                        <button
                                            className="delete-journal-btn"
                                            onClick={() => deleteJournal(journal.id)}
                                            title="Delete echo"
                                            aria-label="Delete echo"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

        </section>
    );
}

export default Journals;
