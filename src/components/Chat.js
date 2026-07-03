import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Avatar3D from './Avatar3D';
import WakeWordDetector from './WakeWordDetector';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [voiceGender, setVoiceGender] = useState('female');
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [voiceInput, setVoiceInput] = useState('');
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const autoSendTimerRef = useRef(null);
  const wakeWordDetectorRef = useRef(null);
  const profileRef = useRef(null);
  const transcriptRef = useRef('');
  const navigate = useNavigate();
  const { courseId } = useParams();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) navigate('/signin');

    fetch('http://localhost:5000/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setUserInfo(data))
    .catch(err => console.error('Error fetching user info:', err));

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log('Voice detected:', transcript);
        setInput(transcript);
        setVoiceInput(transcript);
        transcriptRef.current = transcript;
      };

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => {
        setIsListening(false);
        if (transcriptRef.current && transcriptRef.current.trim()) {
          handleSend(transcriptRef.current);
          transcriptRef.current = '';
          setVoiceInput('');
          setInput('');
        }
      };
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }

    wakeWordDetectorRef.current = new WakeWordDetector(
      'hey assistant',
      () => { if (!isListening && speakingIndex === null) toggleListening(); },
      (transcript) => setVoiceInput(transcript)
    );
  }, [navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleWakeWord = () => {
    if (wakeWordActive) { wakeWordDetectorRef.current?.stop(); setWakeWordActive(false); }
    else { wakeWordDetectorRef.current?.start(); setWakeWordActive(true); }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) { alert('Speech recognition is not supported in your browser'); return; }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      if (autoSendTimerRef.current) clearTimeout(autoSendTimerRef.current);
    } else {
      setVoiceInput('');
      if (speakingIndex !== null) { speechSynthesis.cancel(); setSpeakingIndex(null); }
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendVoiceInput = () => {
    if (voiceInput.trim()) { handleSend(voiceInput); setVoiceInput(''); setInput(''); }
  };

  const handleSend = async (messageText) => {
    const textToSend = String(messageText || input || '');
    if (!textToSend.trim()) return;

    const userMessage = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ message: textToSend, history: messages, courseId })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Unable to get response' }]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text, index) => {
    if ('speechSynthesis' in window) {
      if (speakingIndex === index) {
        speechSynthesis.cancel();
        setSpeakingIndex(null);
      } else {
        if (isListening && recognitionRef.current) {
          recognitionRef.current.stop();
          setIsListening(false);
          if (autoSendTimerRef.current) clearTimeout(autoSendTimerRef.current);
        }
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = speechSynthesis.getVoices();
        let selectedVoice;
        if (voiceGender === 'male') {
          selectedVoice = voices.find(v => v.lang.includes('en-IN') && (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('man')));
        } else {
          selectedVoice = voices.find(v => v.lang.includes('en-IN') && (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('woman')));
        }
        if (!selectedVoice) {
          const indianVoices = voices.filter(v => v.lang.includes('en-IN'));
          selectedVoice = indianVoices.length > 0
            ? (voiceGender === 'male' ? indianVoices[0] : indianVoices[indianVoices.length > 1 ? 1 : 0])
            : voices.find(v => v.lang.includes('en'));
        }
        if (selectedVoice) utterance.voice = selectedVoice;
        utterance.lang = 'en-IN';
        utterance.pitch = voiceGender === 'female' ? 1.2 : 0.9;
        utterance.onend = () => setSpeakingIndex(null);
        setSpeakingIndex(index);
        speechSynthesis.speak(utterance);
      }
    }
  };

  return (
    <div>
      <header className="navbar">
        <div className="nav-left">
          <h1 className="title">Learn - Course Chat</h1>
        </div>
        <div className="nav-right">
          <div style={{ position: 'relative' }} ref={profileRef}>
            <button
              onClick={() => setShowProfile(!showProfile)}
              style={{
                width: '40px', height: '40px', borderRadius: '50%',
                backgroundColor: 'rgba(0, 123, 255, 0.8)',
                border: '2px solid rgba(255, 255, 255, 0.4)',
                color: 'white', fontSize: '18px', cursor: 'pointer', marginRight: '15px'
              }}
            >
              👤
            </button>
            {showProfile && userInfo && (
              <div style={{
                position: 'absolute', top: '50px', right: '0',
                backgroundColor: 'rgba(30, 30, 30, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '15px', padding: '20px', minWidth: '250px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)', zIndex: 1000
              }}>
                <h3 style={{ color: 'white', marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '10px' }}>Profile</h3>
                <div style={{ color: 'rgba(255,255,255,0.9)', lineHeight: '1.8' }}>
                  <p><strong>Name:</strong> {userInfo.name}</p>
                  <p><strong>Email:</strong> {userInfo.email}</p>
                  {userInfo.enrolledCourses?.length > 0 && (
                    <div>
                      <p style={{ marginTop: '10px' }}><strong>Courses:</strong></p>
                      <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                        {userInfo.enrolledCourses.map((course, idx) => (
                          <li key={idx}>{course.title || course}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <button onClick={() => navigate('/user-welcome')} className="logout-btn">Back to Dashboard</button>
        </div>
      </header>

      <div style={{ display: 'flex', height: 'calc(100vh - 80px)', gap: '20px', padding: '20px' }}>

        {/* Chat Section - 70% */}
        <div style={{ flex: '0 0 70%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px', backgroundColor: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.3)' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                marginBottom: '15px',
                textAlign: msg.role === 'user' ? 'right' : 'left',
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                alignItems: 'center',
                gap: '10px'
              }}>
                {msg.role === 'assistant' && (
                  <button
                    onClick={() => speakText(msg.content, idx)}
                    disabled={isListening}
                    style={{
                      padding: '10px',
                      backgroundColor: speakingIndex === idx ? 'rgba(244, 67, 54, 0.9)' : 'rgba(33, 150, 243, 0.9)',
                      color: 'white', border: 'none', borderRadius: '8px',
                      cursor: isListening ? 'not-allowed' : 'pointer',
                      fontSize: '18px', opacity: isListening ? 0.5 : 1,
                      width: '40px', height: '40px', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}
                  >
                    {speakingIndex === idx ? '⏸️' : '🔊'}
                  </button>
                )}
                <div
                  style={{
                    display: 'inline-block', padding: '10px 15px', borderRadius: '10px',
                    backgroundColor: msg.role === 'user' ? 'rgba(0, 123, 255, 0.8)' : 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: msg.role === 'user' ? '1px solid rgba(255, 255, 255, 0.4)' : '1px solid rgba(255,255,255,0.3)',
                    color: '#fff', maxWidth: '70%', wordWrap: 'break-word',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)', transition: 'all 0.3s ease', cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = msg.role === 'user' ? 'rgba(0, 123, 255, 1)' : 'rgba(255, 255, 255, 0.2)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = msg.role === 'user' ? 'rgba(0, 123, 255, 0.8)' : 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && <div style={{ textAlign: 'left', color: 'rgba(255,255,255,0.8)' }}>Typing...</div>}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              style={{
                flex: 1, padding: '12px', borderRadius: '15px',
                border: '2px solid rgba(255,255,255,0.4)', fontSize: '16px',
                background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', color: 'white'
              }}
            />
            <button
              onClick={toggleWakeWord}
              style={{
                padding: '12px 20px',
                backgroundColor: wakeWordActive ? 'rgba(76, 175, 80, 0.8)' : 'rgba(158, 158, 158, 0.8)',
                color: 'white', border: '1px solid rgba(255, 255, 255, 0.4)', borderRadius: '15px',
                cursor: 'pointer', fontSize: '14px', backdropFilter: 'blur(10px)',
                boxShadow: wakeWordActive ? '0 4px 15px rgba(76, 175, 80, 0.3)' : '0 4px 15px rgba(158, 158, 158, 0.3)',
                whiteSpace: 'nowrap'
              }}
            >
              {wakeWordActive ? '🎙️ Active' : '🔇 Wake'}
            </button>
            <button
              onClick={() => setVoiceGender(voiceGender === 'male' ? 'female' : 'male')}
              style={{
                padding: '12px 20px', backgroundColor: 'rgba(156, 39, 176, 0.8)',
                color: 'white', border: '1px solid rgba(255, 255, 255, 0.4)', borderRadius: '15px',
                cursor: 'pointer', fontSize: '18px', backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 15px rgba(156, 39, 176, 0.3)'
              }}
            >
              {voiceGender === 'male' ? '👨' : '👩'}
            </button>
            <button
              onClick={toggleListening}
              disabled={speakingIndex !== null}
              style={{
                padding: '12px 20px',
                backgroundColor: isListening ? 'rgba(244, 67, 54, 0.8)' : (speakingIndex !== null ? 'rgba(204, 204, 204, 0.3)' : 'rgba(33, 150, 243, 0.8)'),
                color: 'white',
                border: isListening ? '1px solid rgba(244, 67, 54, 0.5)' : '1px solid rgba(33, 150, 243, 0.5)',
                borderRadius: '15px', cursor: speakingIndex !== null ? 'not-allowed' : 'pointer',
                fontSize: '18px', opacity: speakingIndex !== null ? 0.5 : 1,
                backdropFilter: 'blur(10px)',
                boxShadow: isListening ? '0 4px 15px rgba(244, 67, 54, 0.3)' : '0 4px 15px rgba(33, 150, 243, 0.3)'
              }}
            >
              🎤
            </button>
            <button
              onClick={() => handleSend()}
              disabled={loading}
              style={{
                padding: '12px 30px', backgroundColor: 'rgba(76, 175, 80, 0.8)',
                color: 'white', border: '1px solid rgba(76, 175, 80, 0.5)', borderRadius: '15px',
                cursor: 'pointer', backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)'
              }}
            >
              Send
            </button>
          </div>
        </div>

        {/* Avatar Section - 30% */}
        <div style={{
          flex: '0 0 30%', display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(20px)', borderRadius: '15px',
          border: '1px solid rgba(255,255,255,0.3)', padding: '20px'
        }}>
          <Avatar3D
            isListening={isListening}
            isSpeaking={speakingIndex !== null}
            voiceGender={voiceGender}
            voiceInput={voiceInput}
            onSendVoiceInput={handleSendVoiceInput}
            onToggleMic={toggleListening}
            userInfo={userInfo}
          />
        </div>
      </div>
    </div>
  );
};

export default Chat;
