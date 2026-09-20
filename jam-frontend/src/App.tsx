import { use, useState } from 'react'
import { BASE_URL } from './constants';
import './App.css'

function App() {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");

  async function createRoom() {
    if (!username) return
    const res = await fetch(`${BASE_URL}/rooms/${username}`, { method: "POST" })
    const data = await res.json()
    console.log(data)
  }

  async function joinRoom() {
    if (!username || !roomId) return
    const socket = new WebSocket(`ws://localhost:3000/rooms/join`)

    socket.onmessage = (e) => {
      console.log(e)
    }

    socket.onopen = (e) => {
      console.log(e)
      socket.send(JSON.stringify({ roomId, username }))
    }

  }
  return (
    <>


      <div>
        <input type="text" name="username" id="username" onChange={(e) => setUsername(e.currentTarget.value)} />
        <div>
          <button onClick={() => createRoom()}>Create Room</button>
        </div>
      </div>

      <div>
        <input placeholder="username" type="text" name="username" id="username" onChange={(e) => setUsername(e.currentTarget.value)} />
        <input placeholder="roomId" type="text" name="roomId" id="roomId" onChange={(e) => setRoomId(e.currentTarget.value)} />
        <div>
          <button onClick={() => joinRoom()}>Join Room</button>
        </div>
      </div>
    </>
  )
}

export default App
