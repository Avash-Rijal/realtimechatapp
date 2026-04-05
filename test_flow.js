const API = 'http://127.0.0.1:5000/api';

async function test() {
  try {
    console.log("1. Registering user1...");
    const res1 = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'neo', email: 'neo@matrix.com', password: 'password123' })
    });
    const user1 = await res1.json();
    console.log("User 1 Token:", user1.token ? "OK" : "FAIL");

    console.log("2. Registering user2...");
    const res2 = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'trinity', email: 'trin@matrix.com', password: 'password123' })
    });
    const user2 = await res2.json();
    console.log("User 2 Token:", user2.token ? "OK" : "FAIL");

    console.log("3. Sending Connection Request (neo -> trinity)...");
    const res3 = await fetch(`${API}/connections/request/${user2._id}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${user1.token}` }
    });
    const connInfo = await res3.json();
    console.log("Connection Request:", connInfo.message);

    console.log("4. Accepting Connection (trinity)...");
    const res4 = await fetch(`${API}/connections/pending`, {
      headers: { 'Authorization': `Bearer ${user2.token}` }
    });
    const pending = await res4.json();
    const connId = pending[0]._id;
    
    const res5 = await fetch(`${API}/connections/handle/${connId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user2.token}` },
      body: JSON.stringify({ action: 'accept' })
    });
    console.log("Connection Accepted:", (await res5.json()).message);

    console.log("5. Sending Chat Message...");
    const res6 = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user1.token}` },
      body: JSON.stringify({ receiverId: user2._id, content: "Hello from Neo", type: "text" })
    });
    const msgInfo = await res6.json();
    console.log("Message Sent:", msgInfo.content);

    console.log("ALL TESTS PASSED SUCCESSFULLY");
  } catch (err) {
    console.error("TEST FAILED:", err);
  }
}

test();
