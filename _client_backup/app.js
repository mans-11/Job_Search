const API_URL = 'http://localhost:3000';
let token = '';
let socket = null;
let currentChatId = null;
let currentUserId = null; // We'll extract this from JWT if possible, or just deduce it from chat messages

// --- DOM Elements ---
const authOverlay = document.getElementById('authOverlay');
const tokenInput = document.getElementById('tokenInput');
const connectBtn = document.getElementById('connectBtn');
const authError = document.getElementById('authError');

const chatList = document.getElementById('chatList');
const mainChatArea = document.getElementById('mainChatArea');
const emptyState = document.getElementById('emptyState');
const activeChat = document.getElementById('activeChat');
const currentChatName = document.getElementById('currentChatName');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

const newChatBtn = document.getElementById('newChatBtn');
const newChatModal = document.getElementById('newChatModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const receiverIdInput = document.getElementById('receiverIdInput');
const startChatBtn = document.getElementById('startChatBtn');

// --- Initialization & Auth ---

connectBtn.addEventListener('click', () => {
  const input = tokenInput.value.trim();
  if (!input) {
    authError.textContent = 'Please enter a valid token';
    return;
  }
  
  // Try to parse basic JWT just to get user ID if needed
  try {
    const payload = JSON.parse(atob(input.split('.')[1]));
    currentUserId = payload.id; // Usually it's id or _id in NestJS JWT payloads
  } catch(e) {
    console.warn("Could not parse JWT payload, that's okay:", e);
  }

  token = input;
  authError.textContent = 'Connecting...';
  
  initSocket();
  fetchChats();
});

function initSocket() {
  socket = io(API_URL, {
    extraHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  socket.on('connect', () => {
    console.log('Connected to WebSocket server');
    authOverlay.classList.add('hidden');
  });

  socket.on('connect_error', (err) => {
    console.error('Connection Error:', err);
    authError.textContent = 'Socket connection failed. Check terminal for server errors or token validity.';
  });

  // Listen for real-time events
  socket.on('receiveMessage', (data) => {
    console.log('New message received:', data);
    if (currentChatId === data.chatId) {
      appendMessage(data.message, data.senderId, new Date().toISOString());
      scrollToBottom();
    }
    // Refresh chats to update latest message stub ideally
    fetchChats();
  });

  socket.on('newChat', (data) => {
    console.log('New chat notification:', data);
    fetchChats();
  });
}

// --- API Calls ---

async function fetchAPI(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'API Error');
  }

  return res.json();
}

async function fetchChats() {
  try {
    const data = await fetchAPI('/chat');
    renderChatsList(data.chats || data); // Depending on your backend response wrapper
  } catch (error) {
    console.error('Failed to fetch chats:', error);
    authError.textContent = 'Failed to fetch chats. Invalid token?';
  }
}

async function fetchChatMessages(chatId) {
  try {
    const data = await fetchAPI(`/chat/${chatId}`);
    renderMessages(data.messages || data); // Depending on wrapper
  } catch (error) {
    console.error('Failed to fetch messages:', error);
  }
}

// --- UI Rendering ---

function renderChatsList(chatsArray) {
  chatList.innerHTML = '';
  
  if (!chatsArray || chatsArray.length === 0) {
    chatList.innerHTML = '<div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.9rem;">No chats yet.</div>';
    return;
  }

  chatsArray.forEach(chat => {
    // Determine the "other user" based on senderId vs receiverId
    // If we couldn't parse currentUserId from token, we'll just show the IDs
    const otherUserId = (chat.senderId === currentUserId) ? chat.receiverId : chat.senderId;
    const shortId = otherUserId ? otherUserId.substring(otherUserId.length - 6) : chat._id.substring(chat._id.length - 6);
    
    const div = document.createElement('div');
    div.className = `chat-item ${currentChatId === chat._id ? 'active' : ''}`;
    div.onclick = () => openChat(chat._id, `User ...${shortId}`);
    
    div.innerHTML = `
      <div class="chat-avatar">${shortId.substring(0,2).toUpperCase()}</div>
      <div class="chat-info">
        <h5>User ...${shortId}</h5>
        <p>Click to view conversation</p>
      </div>
    `;
    
    chatList.appendChild(div);
  });
}

function openChat(chatId, chatName) {
  currentChatId = chatId;
  currentChatName.textContent = chatName;

  // Update UI selection
  document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));
  // (In a fuller app you'd find the exact DOM element and add 'active')

  emptyState.classList.add('hidden');
  activeChat.classList.remove('hidden');

  messagesContainer.innerHTML = '<div style="text-align: center; color: #999;">Loading messages...</div>';
  fetchChatMessages(chatId);
  fetchChats(); // Refresh list to set active class properly
}

function renderMessages(msgsArray) {
  messagesContainer.innerHTML = '';
  
  if (!msgsArray || msgsArray.length === 0) {
    messagesContainer.innerHTML = '<div style="text-align: center; color: #999; margin-top: auto;">Say hello! 👋</div>';
    return;
  }

  msgsArray.forEach(msg => {
    appendMessage(msg.body || msg.message, msg.senderIdId || msg.senderId, msg.createdAt);
  });
  
  scrollToBottom();
}

function appendMessage(text, senderId, timestamp) {
  // If senderId matches our ID from JWT, it's sent. Otherwise received.
  // If we couldn't parse it, we'll treat all as received unless sent in this session locally.
  const isSent = (senderId === currentUserId);
  
  const div = document.createElement('div');
  div.className = `message ${isSent ? 'sent' : 'received'}`;
  
  const dateStr = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  div.innerHTML = `
    <div class="message-bubble">${text}</div>
    <div class="message-time">${dateStr}</div>
  `;
  
  // Remove the "Say hello" placeholder if it's there
  if (messagesContainer.innerHTML.includes('Say hello')) {
    messagesContainer.innerHTML = '';
  }

  messagesContainer.appendChild(div);
}

function scrollToBottom() {
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// --- User Actions ---

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});

function sendMessage() {
  if (!currentChatId || !socket) return;
  
  const text = messageInput.value.trim();
  if (!text) return;
  
  // 1. Send via Socket
  socket.emit('sendMessage', {
    chatId: currentChatId,
    message: text
  });

  // 2. Optimistically append to UI (Assuming we are the sender)
  appendMessage(text, currentUserId, new Date().toISOString());
  scrollToBottom();

  messageInput.value = '';
}

// Modal Logic
newChatBtn.addEventListener('click', () => newChatModal.classList.remove('hidden'));
closeModalBtn.addEventListener('click', () => newChatModal.classList.add('hidden'));

startChatBtn.addEventListener('click', async () => {
  const recId = receiverIdInput.value.trim();
  if (!recId) return alert('Enter a valid ObjectId');

  try {
    startChatBtn.textContent = 'Starting...';
    startChatBtn.disabled = true;

    const res = await fetchAPI('/chat/start', {
      method: 'POST',
      body: JSON.stringify({ receiverId: recId })
    });

    newChatModal.classList.add('hidden');
    receiverIdInput.value = '';
    
    // Refresh chats and open the new one
    await fetchChats();
    if(res.chat && res.chat._id) {
      openChat(res.chat._id, `User ...${recId.substring(recId.length - 6)}`);
    }

  } catch (error) {
    alert(error.message);
  } finally {
    startChatBtn.textContent = 'Start Chat';
    startChatBtn.disabled = false;
  }
});
