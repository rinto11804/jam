import { useRef, useState } from "react";

interface JoinRoomFormProps {
    setError: (error: string) => void
    selectedRoomId: string
}

export default function JoinRoomForm({ setError, selectedRoomId }: JoinRoomFormProps) {

    const [username, setUsername] = useState("")
    const socket = useRef<WebSocket | null>(null);

    const roomId = selectedRoomId;

    function joinRoom() {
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

        if (socket.current) {
            socket.current.close();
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

            socket.current = ws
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
            socket.current = socket.current === ws ? null : socket.current
        };
    }

    return (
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
                        value={username}
                        onChange={(e) =>
                            setUsername(
                                e.currentTarget.value
                            )
                        }
                    />

                </div>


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
                        disabled
                    />

                </div>

            </div>

            <div className="card-footer">

                <button
                    className="button"
                    onClick={joinRoom}
                    disabled={
                        !username.trim() ||
                        !roomId.trim()
                    }
                >
                    Join Room
                </button>

            </div>

        </section>
    )
}