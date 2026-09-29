import { useState } from "react";
import CreateRoomForm from "../components/CreateRoomForm";
import JoinRoomForm from "../components/JoinRoomForm";
import RoomList from "../components/RoomList";


export function Home() {
    const [selectedRoomId, setSelectedRoomId] = useState("");
    const [error, setError] = useState("");
    return (
        <section className="home">
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}
            <div className="container">
                <CreateRoomForm setError={setError} />
                <JoinRoomForm setError={setError} selectedRoomId={selectedRoomId} />
            </div>
            <RoomList selectRoom={setSelectedRoomId} />
        </section >
    )
}