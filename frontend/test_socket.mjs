import { io } from 'socket.io-client';

const API = 'http://127.0.0.1:5000/api';
const SOCKET_URL = 'http://127.0.0.1:5000';

async function testWebSocket() {
  try {
    console.log("1. Registering Alice...");
    const resA = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice_sock2', email: 'alice_sock2@matrix.com', password: 'password123' })
    });
    const alice = await resA.json();

    console.log("2. Registering Bob...");
    const resB = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'bob_sock2', email: 'bob_sock2@matrix.com', password: 'password123' })
    });
    const bob = await resB.json();

    console.log("3. Bob connecting via Socket...");
    const socket = io(SOCKET_URL);
    
    socket.on('connect', () => {
      console.log('Bob Socket connected!');
      socket.emit('setup', bob._id);
    });

    socket.on('receiveMessage', (msg) => {
      console.log('>>> BOB RECEIVED MESSAGE VIA SOCKET:', msg.content);
      console.log('>>> TEST PASSED! Exiting...');
      process.exit(0);
    });

    // Wait slightly to ensure socket room is joined
    await new Promise(r => setTimeout(r, 1000));

    console.log("4. Alice sending HTTP message to Bob...");
    await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${alice.token}` },
      body: JSON.stringify({ receiverId: bob._id, content: "Hello from Alice over Socket!", type: "text" })
    });

    // Timeout
    setTimeout(() => {
        console.error(">>> TEST FAILED: Bob di d not receive message via socket.");
        process.exit(1);
    }, 5000);

  } catch (err) {
    console.error("TEST FAILED:", err);
    process.exit(1);
  }
}

testWebSocket();
