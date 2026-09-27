import { useState } from "react";
import CreateRoomForm from "./components/CreateRoomForm";
import JoinRoomForm from "./components/JoinRoomForm";
import RoomList from "./components/RoomList";
import "./App.css";

function App() {

  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [error, setError] = useState("");

  console.log("App", selectedRoomId)

  return (
    <main className="app">

      <header className="app-header">
        <h1>Scribble</h1>

        <p>
          Create a room, invite your friends and
          start drawing together.
        </p>
      </header>


      {error && (
        <div
          className="error-message"
        >
          {error}
        </div>
      )}
      <div className="container">

        <CreateRoomForm setError={setError} />

        <JoinRoomForm setError={setError} selectedRoomId={selectedRoomId} />

        <RoomList selectRoom={setSelectedRoomId} />

      </div>

    </main>
  );
}

export default App; 