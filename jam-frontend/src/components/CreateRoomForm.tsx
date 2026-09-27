import { useState } from "react";
import { createRoomByUsername } from "../api/room";

interface CreateRoomFormProps {
    setError: (error: string) => void
}

export default function CreateRoomForm({ setError }: CreateRoomFormProps) {

    const [username, setUsername] = useState("");
    const [roomId, setRooomId] = useState("")


    async function copyRoomId() {
        if (!roomId) {
            return;
        }

        try {
            await navigator.clipboard.writeText(
                roomId
            );
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    }


    async function createRoom() {

        if (!username) {
            setError("Enter a username.");
            return;
        }

        setError("");

        try {
            const newRoomId = await createRoomByUsername(username)
            if (newRoomId) {
                setRooomId(newRoomId);
            }

            setUsername("");
        } catch (err) {
            console.error(err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        }
    }


    return (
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
                        value={username}
                        onChange={(e) =>
                            setUsername(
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
                    disabled={!username.trim()}
                >
                    Create Room
                </button>

            </div>

            {/* Created Room */}

            {roomId && (
                <div className="room-created">

                    <span className="room-created-label">
                        Room created successfully
                    </span>

                    <div className="room-id">
                        <code>{roomId}</code>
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
    )
}