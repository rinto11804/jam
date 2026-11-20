import { useEffect, useState } from "react";
import DrawBoard from "../components/DrawBoard";
import { UsernameDialog } from "../components/UsernameDialog";
import { useSocket } from "../hooks/use-websocket";
import { WEBSOCKET_URL } from "../utils/constants";
import { useParams } from "react-router";

export default function Room() {
    const [username, setUsername] = useState("");
    const { socket, connect, close } = useSocket();

    const params = useParams()

    useEffect(() => {
        if (!username && !socket.current) return

        if (socket.current?.OPEN) close();

        if (!params.roomId) return;

        connect(
            new WebSocket(WEBSOCKET_URL),
            params.roomId,
            username
        )
    }, [username])

    return (
        <section className="room">
            <UsernameDialog getUsername={setUsername} />
            <DrawBoard />
        </section>
    );
}