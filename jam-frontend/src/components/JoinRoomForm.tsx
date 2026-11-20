
import { useNavigate } from "react-router";

interface JoinRoomFormProps {
    selectedRoomId: string
}

export default function JoinRoomForm({ selectedRoomId }: JoinRoomFormProps) {

    const roomId = selectedRoomId;
    const navigate = useNavigate()

    function joinRoom() {
        const selectedRoomId = roomId.trim();

        if (!selectedRoomId) {
            return;
        }

        try {
            navigate(`room/${selectedRoomId}`)
        } catch (err) {
            console.log(err);
        }

    }

    return (
        <section className="card">

            <header>


                <h2 className="card-title">
                    Join Room
                </h2>



            </header>

            <div className="card-body">
                <p className="card-description">
                    Enter a room ID to join an existing
                    room.
                </p>


                <div className="input-group">

                    <label
                        htmlFor="room-id"
                    >
                        Room ID
                        <input
                            id="room-id"
                            type="text"
                            placeholder="Enter room ID"
                            value={roomId}
                            disabled
                        />
                    </label>

                </div>

            </div>

            <footer>

                <button
                    onClick={joinRoom}
                    disabled={
                        !roomId.trim()
                    }
                >
                    Join Room
                </button>

            </footer>

        </section>
    )
}