import { useNavigate } from "react-router";
import { createRoomByUsername } from "../api/room";

export default function CreateRoomForm() {

    const navigate = useNavigate();

    async function createRoom() {
        try {
            const roomId = await createRoomByUsername()
            navigate(`room/${roomId}`)
        } catch (err) {
            console.error(err);
        }
    }


    return (
        <section className="card">

            <header>
                <h4 className="card-title">
                    Create Room
                </h4>


            </header>
            <p className="card-description">
                Create a new room and invite others.
            </p>

            <footer>

                <button
                    className="button"
                    onClick={createRoom}
                >
                    Create Room
                </button>

            </footer>

        </section>
    )
}