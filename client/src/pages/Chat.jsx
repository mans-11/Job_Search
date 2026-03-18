import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { api } from '../utils/api';
import { PenSquare, Send, Search } from 'lucide-react';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [recId, setRecId] = useState('');
  const [messageInput, setMessageInput] = useState('');
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  // A fake user ID just to determine sent/received bubbles.
  // In a real app the JWT payload is parsed.
  const [currentUserId, setCurrentUserId] = useState('');

  useEffect(() => {
    // Attempt JWT parse
    try {
      const payload = JSON.parse(atob(api.token.split('.')[1]));
      setCurrentUserId(payload.id || payload._id || '');
    } catch(e) {}

    // Init Socket
    socketRef.current = io('http://localhost:3000', {
      extraHeaders: {
        Authorization: `Bearer ${api.token}`
      }
    });

    socketRef.current.on('connect', () => console.log('WebSocket Connected'));

    socketRef.current.on('receiveMessage', (data) => {
      // If the received message is for our currently active chat, push it into view
      if (activeChatId === data.chatId) {
        setMessages(prev => [...prev, data]);
      }
      // Also refresh sidebar chat list
      fetchChats();
    });

    socketRef.current.on('newChat', () => {
      fetchChats();
    });

    fetchChats();

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  // eslint-disable-next-line
  }, []);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchChats = async () => {
    try {
      const res = await api.request('/chat');
      setChats(res.chats || res || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      setMessages([]); // clear current
      const res = await api.request(`/chat/${chatId}`);
      setMessages(res.messages || res || []);
    } catch (e) {
      console.error(e);
    }
  };

  const openChat = (chatId) => {
    setActiveChatId(chatId);
    fetchMessages(chatId);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChatId) return;

    socketRef.current.emit('sendMessage', {
      chatId: activeChatId,
      message: messageInput.trim()
    });

    // Optimistically update
    setMessages(prev => [...prev, {
      message: messageInput.trim(),
      senderId: currentUserId,
      createdAt: new Date().toISOString()
    }]);

    setMessageInput('');
  };

  const startNewChat = async () => {
    if (!recId) return;
    try {
      const res = await api.request('/chat/start', {
        method: 'POST',
        body: JSON.stringify({ receiverId: recId })
      });
      setModalOpen(false);
      setRecId('');
      await fetchChats();
      if (res.chat?._id) openChat(res.chat._id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden' }}>
      
      {/* Sidebar */}
      <div style={{ width: '350px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--surface-1)' }}>
        <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Conversations</h3>
          <button className="btn" style={{ padding: '0.4rem', color: 'var(--primary)', background: 'transparent' }} onClick={() => setModalOpen(true)}>
            <PenSquare size={20} />
          </button>
        </div>
        
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', top: '50%', left: '1.5rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search..." className="input-field" style={{ paddingLeft: '2.5rem', padding: '0.5rem 1rem 0.5rem 2.5rem', borderRadius: '20px' }} />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {chats.length === 0 ? <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No active chats.</p> : chats.map(c => {
            const otherUser = c.senderId === currentUserId ? c.receiverId : c.senderId;
            const shortId = otherUser ? otherUser.substring(otherUser.length - 6) : c._id.substring(c._id.length - 6);
            return (
              <div 
                key={c._id} 
                onClick={() => openChat(c._id)}
                style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid var(--border)', background: activeChatId === c._id ? 'rgba(99, 102, 241, 0.1)' : 'transparent', borderLeft: activeChatId === c._id ? '4px solid var(--primary)' : '4px solid transparent' }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {shortId.substring(0,2).toUpperCase()}
                </div>
                <div>
                  <h5 style={{ fontWeight: '600', marginBottom: '4px' }}>User ...{shortId}</h5>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tap to message</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
        {!activeChatId ? (
           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
             <MessageSquare size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
             <p>Select a chat to start messaging</p>
           </div>
        ) : (
          <>
            <div style={{ padding: '1.25rem 1.5rem', background: 'var(--surface-1)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
               <h4 style={{ fontSize: '1.1rem' }}>Chat Conversation</h4>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               {messages.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 'auto' }}>Say Hello! 👋</p> : undefined}
               
               {messages.map((m, i) => {
                 const isSent = (m.senderId === currentUserId) || (!m.senderId); // If we lack ID, assume sent optimistically
                 return (
                   <div key={i} style={{ display: 'flex', flexDirection: 'column', maxWidth: '70%', alignSelf: isSent ? 'flex-end' : 'flex-start' }}>
                     <div style={{ padding: '0.75rem 1rem', borderRadius: '16px', background: isSent ? 'var(--primary)' : 'var(--surface-2)', color: isSent ? 'white' : 'var(--text-main)', borderBottomRightRadius: isSent ? '4px' : '16px', borderBottomLeftRadius: !isSent ? '4px' : '16px' }}>
                       {m.message || m.body}
                     </div>
                     <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', alignSelf: isSent ? 'flex-end' : 'flex-start' }}>
                       {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                     </span>
                   </div>
                 )
               })}
               <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} style={{ padding: '1rem 1.5rem', background: 'var(--surface-1)', borderTop: '1px solid var(--border)', display: 'flex', gap: '1rem' }}>
               <input 
                 type="text" 
                 placeholder="Type a message..." 
                 className="input-field" 
                 style={{ flex: 1, borderRadius: '24px' }} 
                 value={messageInput}
                 onChange={e => setMessageInput(e.target.value)}
               />
               <button type="submit" className="btn btn-primary" style={{ width: '48px', height: '48px', padding: 0, borderRadius: '50%' }}>
                 <Send size={18} style={{ marginLeft: '2px' }}/>
               </button>
            </form>
          </>
        )}
      </div>

      {/* New Chat Modal (Overlay) */}
      {modalOpen && (
        <div className="animate-fade" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Start New Chat</h3>
            <div className="input-group">
              <label>Receiver ObjectId</label>
              <input type="text" className="input-field" placeholder="64b1f..." value={recId} onChange={e => setRecId(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={startNewChat}>Start Chat</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Chat;
