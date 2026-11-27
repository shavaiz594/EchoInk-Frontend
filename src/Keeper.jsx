import './Keeper.css';
import { useState } from 'react';
import { Sparkles, BookOpen, MessageCircle, Send,Mail } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
function Keeper() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);  
  
async function send(text = input) {
  if (!text.trim() || loading) return;

  const question = text.trim();

  setMessages(prev => [
    ...prev,
    { text: question, role: 'user' },
    { text: '', role: 'assistant' }
  ]);

  setInput('');
  setLoading(true);

  try {
    const baseURL =
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

    const token = localStorage.getItem('jwt');

    const response = await fetch(
      `${baseURL}/chat/echoink?message=${encodeURIComponent(question)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Streaming response is unavailable');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';

    function appendChunk(chunk) {
      setMessages(prev => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;

        if (updated[lastIndex]?.role === 'assistant') {
          updated[lastIndex] = {
            ...updated[lastIndex],
            text: updated[lastIndex].text + chunk
          };
        }

        return updated;
      });
    }

    function processEvents() {
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || '';

      events.forEach(event => {
        const data = event
        .split(/\r?\n/)
        .filter(line => line.startsWith('data:'))
        .map(line => line.slice(5))
        .join('\n');

        if (data) {
          appendChunk(data);
        }
      });
    }

    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      processEvents();
    }

    buffer += decoder.decode();

    // Process any remaining event after the stream closes.
    if (buffer.trim()) {
      const data = buffer
        .split(/\r?\n/)
        .filter(line => line.startsWith('data:'))
        .map(line => line.slice(5))
        .join('\n');

      if (data) appendChunk(data);
    }

  } catch (error) {
    console.error('Keeper API error:', error);

    setMessages(prev => {
      const updated = [...prev];
      const lastIndex = updated.length - 1;

      if (updated[lastIndex]?.role === 'assistant') {
        updated[lastIndex] = {
          ...updated[lastIndex],
          text: 'I could not respond right now. Please try again.'
        };
      }

      return updated;
    });

  } finally {
    setLoading(false);
  }
}


  return (
    <section className="page keeper-page">
      <div className="eyebrow">A COMPANION FOR THOUGHT</div>

      <h1>Keeper of <em>Echoes.</em></h1>
      <div className="chat">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="keeper-mark">
                <Sparkles />
              </div>

              <h2>
                What shall we <em>explore today?</em>
              </h2>

              <p>
                Bring a question, or revisit the thoughts you've gathered.
              </p>

              <div className="suggestions">
                <button
                  type="button"
                  onClick={() => setInput(
                    'What patterns do you notice in my past journal entries?'
                  )}
                >
                  <BookOpen />
                  <b>Reflect on Your Past Echoes</b>
                  <small>
                    Revisit the thoughts you've left behind.
                  </small>
                </button>

                <button
                  type="button"
                  onClick={() => setInput(
                    'I have something on my mind. Can you help me explore it?'
                  )}
                >
                  <MessageCircle />
                  <b>Ask Anything</b>
                  <small>
                    Ask a question or explore any topic.
                  </small>
                </button>
                <button
                type="button"
                onClick={() => {
                  setInput(
                    "I have something I've never felt comfortable sharing. Can you listen?"
                  );
                }}
              >
                <Mail />
                <b>Unsent Echoes</b>
                <small>Let out the words you've kept within.</small>
              </button>
              </div>
            </div>
          ) : (
          <div className="messages">
              {messages.map((m, i) => (
              <div key={i} className={`message ${m.role}`}>
                  <span>
                  {m.role === 'user' ? 'You' : 'Keeper'}
                  </span>

                  <div className="assistant-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {m.text}
                  </ReactMarkdown>
                  </div>
              </div>
              ))}

              {loading && (
              <div className="streaming-indicator">
                  Keeper is thinking...
              </div>
              )}
          </div>
          )}

        <form
          className="chat-input"
          onSubmit={e => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask the Keeper anything..."
          />

          <button
            className="send"
            type="submit"
            aria-label="Send"
            disabled={!input.trim() || loading}
          >
            <Send size={17} />
          </button>
        </form>
      </div>
    </section>
  );
}

export default Keeper;
