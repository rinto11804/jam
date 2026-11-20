import { useState } from "react";
import CreateRoomForm from "../components/CreateRoomForm";
import JoinRoomForm from "../components/JoinRoomForm";
import RoomList from "../components/RoomList";


export function Home() {
    const [selectedRoomId, setSelectedRoomId] = useState("");

    return (
        <section className="home">
            <div className="hstack">
                <CreateRoomForm />
                <JoinRoomForm selectedRoomId={selectedRoomId} />
            </div>
            <RoomList selectRoom={setSelectedRoomId} />
        </section >
    )
}