import { useState } from "react";
import { useSocket } from "../hooks/use-websocket";
import { WEBSOCKET_URL } from "../utils/constants";
import { useNavigate } from "react-router";

interface JoinRoomFormProps {
    setError: (error: string) => void
    selectedRoomId: string
}

export default function JoinRoomForm({ setError, selectedRoomId }: JoinRoomFormProps) {

    const [username, setUsername] = useState("")
    const roomId = selectedRoomId;
    const { connect } = useSocket()
    const navigate = useNavigate()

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

        try {
            connect(
                new WebSocket(WEBSOCKET_URL),
                selectedRoomId,
                username,
            )
            navigate("/room")
        } catch (err) {
            setError("failed to join member")
        }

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