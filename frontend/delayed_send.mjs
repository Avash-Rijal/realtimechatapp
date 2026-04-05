const API = 'http://127.0.0.1:5000/api';

async function delayedSend() {
  try {
    console.log("DELAY SCRIPT: Logging in User A (sender)...");
    const resA = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alpha2_new@test.com', password: 'password123' })
    });
    const alpha2 = await resA.json();

    console.log("DELAY SCRIPT: Getting User B (receiver)...");
    const resB = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'beta2@test.com', password: 'password123' })
    });
    const beta2 = await resB.json();

    console.log("DELAY SCRIPT: Waiting 20 seconds for Subagent to load DOM...");
    await new Promise(r => setTimeout(r, 20000));

    console.log("DELAY SCRIPT: Sending real-time message now!");
    const msgRes = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${alpha2.token}` },
      body: JSON.stringify({ receiverId: beta2._id, content: "Dynamic Socket DOM Update Test!", type: "text" })
    });
    
    console.log("DELAY SCRIPT: Message sent!", await msgRes.json());
  } catch (err) {
    console.error("DELAY SCRIPT FAILED:", err);
  }
}

delayedSend();
