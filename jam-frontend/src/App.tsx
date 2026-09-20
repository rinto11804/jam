import { useEffect, useState } from "react";
import { BASE_URL } from "./constants";
import "./App.css";

/* =========================
   Types
   ========================= */

interface Room {
  roomId: string;
  memberCount?: number;
}

interface ApiResponse<T> {
  message: string;
  data: T;
}

interface CreateRoomResponse {
  roomId?: string;
  id?: string;
}

/* =========================
   App
   ========================= */

function App() {
  /* Create Room */

  const [createUsername, setCreateUsername] = useState("");
  const [createdRoomId, setCreatedRoomId] = useState("");

  /* Join Room */

  const [joinUsername, setJoinUsername] = useState("");
  const [roomId, setRoomId] = useState("");

  /* Room List */

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  /* Status */

  const [error, setError] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);

  /* =========================
     Create Room
     ========================= */

  async function createRoom() {
    const username = createUsername.trim();

    if (!username) {
      setError("Enter a username.");
      return;
    }

    setError("");

    try {
      const res = await fetch(
        `${BASE_URL}/rooms/${encodeURIComponent(username)}`,
        {
          method: "POST",
        }
      );

      if (!res.ok) {
        throw new Error("Failed to create room.");
      }

      const response: ApiResponse<CreateRoomResponse> =
        await res.json();

      const newRoomId =
        response.data?.roomId ?? response.data?.id;

      if (newRoomId) {
        setCreatedRoomId(newRoomId);
        setRoomId(newRoomId);
      }

      setCreateUsername("");

      await getRooms();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  }

  /* =========================
     Get Rooms
     ========================= */

  async function getRooms() {
    setLoadingRooms(true);

    try {
      const res = await fetch(`${BASE_URL}/rooms`);

      if (!res.ok) {
        throw new Error("Failed to fetch rooms.");
      }

      const response = await res.json();

      console.log("Rooms:", response);

      const rooms = response.data as Record<string, Room>

      const roomList: Room[] = Object.values(rooms)

      console.log(roomList);


      setRooms(roomList);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch rooms."
      );
    } finally {
      setLoadingRooms(false);
    }
  }

  /* =========================
     Join Room
     ========================= */

  function joinRoom() {
    const username = joinUsername.trim();
    const selectedRoomId = roomId.trim();

    if (!username) {
      setError("Enter a username.");
      return;
    }

    if (!selectedRoomId) {
      setError("Enter a room ID.");
      return;
    }

    setError("");

    /* Close previous socket */

    if (socket) {
      socket.close();
    }

    const ws = new WebSocket(
      "ws://localhost:3000/rooms/join"
    );

    ws.onopen = () => {
      console.log("WebSocket connected");

      ws.send(
        JSON.stringify({
          roomId: selectedRoomId,
          username,
        })
      );

      setSocket(ws);
    };

    ws.onmessage = (event) => {
      console.log("WebSocket message:", event.data);

      try {
        const message = JSON.parse(event.data);

        console.log("Parsed message:", message);
      } catch {
        console.log("Raw message:", event.data);
      }
    };

    ws.onerror = (event) => {
      console.error("WebSocket error:", event);

      setError("WebSocket connection failed.");
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");

      setSocket((currentSocket) =>
        currentSocket === ws ? null : currentSocket
      );
    };
  }

  /* =========================
     Select Room
     ========================= */

  function selectRoom(id: string) {
    setRoomId(id);

    document
      .getElementById("join-username")
      ?.focus();
  }

  /* =========================
     Copy Room ID
     ========================= */

  async function copyRoomId() {
    if (!createdRoomId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        createdRoomId
      );
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  /* =========================
     Load Rooms
     ========================= */

  useEffect(() => {
    getRooms();

    return () => {
      socket?.close();
    };
  }, []);

  /* =========================
     UI
     ========================= */

  return (
    <main className="app">

      {/* Header */}

      <header className="app-header">
        <h1>Scribble</h1>

        <p>
          Create a room, invite your friends and
          start drawing together.
        </p>
      </header>

      <div className="container">

        {/* =====================
            Error
           ===================== */}

        {error && (
          <div
            className="error-message"
            style={{
              gridColumn: "1 / -1",
            }}
          >
            {error}
          </div>
        )}

        {/* =====================
            Create Room
           ===================== */}

        <section className="card">

          <div className="card-header">

            <div>
              <h2 className="card-title">
                Create Room
              </h2>

              <p className="card-description">
                Create a new room and invite others.
              </p>
            </div>

          </div>

          <div className="card-body">

            <div className="input-group">

              <label
                className="input-label"
                htmlFor="create-username"
              >
                Username
              </label>

              <input
                id="create-username"
                className="input"
                type="text"
                placeholder="Enter your username"
                value={createUsername}
                onChange={(e) =>
                  setCreateUsername(
                    e.currentTarget.value
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    createRoom();
                  }
                }}
              />

            </div>

          </div>

          <div className="card-footer">

            <button
              className="button"
              onClick={createRoom}
              disabled={!createUsername.trim()}
            >
              Create Room
            </button>

          </div>

          {/* Created Room */}

          {createdRoomId && (
            <div className="room-created">

              <span className="room-created-label">
                Room created successfully
              </span>

              <div className="room-id">
                <code>{createdRoomId}</code>
              </div>

              <p>
                Share this room ID with your friends.
              </p>

              <button
                className="button button-secondary"
                onClick={copyRoomId}
                style={{
                  marginTop: "10px",
                }}
              >
                Copy Room ID
              </button>

            </div>
          )}

        </section>

        {/* =====================
            Join Room
           ===================== */}

        <section className="card">

          <div className="card-header">

            <div>
              <h2 className="card-title">
                Join Room
              </h2>

              <p className="card-description">
                Enter a room ID to join an existing
                room.
              </p>
            </div>

          </div>

          <div className="card-body">

            {/* Username */}

            <div className="input-group">

              <label
                className="input-label"
                htmlFor="join-username"
              >
                Username
              </label>

              <input
                id="join-username"
                className="input"
                type="text"
                placeholder="Enter your username"
                value={joinUsername}
                onChange={(e) =>
                  setJoinUsername(
                    e.currentTarget.value
                  )
                }
              />

            </div>

            {/* Room ID */}

            <div className="input-group">

              <label
                className="input-label"
                htmlFor="room-id"
              >
                Room ID
              </label>

              <input
                id="room-id"
                className="input"
                type="text"
                placeholder="Enter room ID"
                value={roomId}
                onChange={(e) =>
                  setRoomId(
                    e.currentTarget.value
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    joinRoom();
                  }
                }}
              />

            </div>

          </div>

          <div className="card-footer">

            <button
              className="button"
              onClick={joinRoom}
              disabled={
                !joinUsername.trim() ||
                !roomId.trim()
              }
            >
              Join Room
            </button>

          </div>

        </section>

        {/* =====================
            Available Rooms
           ===================== */}

        <section className="rooms-section">

          <div className="section-header">

            <div>
              <h2>Available Rooms</h2>

              <p>
                Select an active room to join.
              </p>
            </div>

            <button
              className="button button-secondary"
              onClick={getRooms}
              disabled={loadingRooms}
            >
              {loadingRooms
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>

          <div className="rooms">

            {/* Loading */}

            {loadingRooms && (
              <div className="empty-state">
                <p>Loading rooms...</p>
              </div>
            )}

            {/* No Rooms */}

            {!loadingRooms &&
              rooms.length === 0 && (
                <div className="empty-state">

                  <span>✦</span>

                  <p>
                    No active rooms
                  </p>

                  <small>
                    Create a room to get started.
                  </small>

                </div>
              )}


            {!loadingRooms &&
              rooms.map((room) => (

                <div
                  className="room-card"
                  key={room.roomId}
                >

                  <div className="room-info">

                    <span className="room-status">
                      ● Active
                    </span>

                    <h3>
                      {room.roomId}
                    </h3>

                    {room.memberCount !==
                      undefined && (
                        <p>
                          {room.memberCount}{" "}
                          participant
                          {room.memberCount === 1
                            ? ""
                            : "s"}
                        </p>
                      )}

                  </div>

                  <button
                    className="button button-secondary"
                    onClick={() =>
                      selectRoom(room.roomId)
                    }
                  >
                    Select
                  </button>

                </div>

              ))}

          </div>

        </section>

      </div>

    </main>
  );
}

export default App; 