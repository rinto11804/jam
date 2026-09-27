import { useEffect, useState } from "react"
import { getRooms } from "../api/room"
import type { Room } from "../types/room"


interface RoomListProps {
    selectRoom: (roomId: string) => void
}

export default function RoomList({ selectRoom }: RoomListProps) {
    const [rooms, setRooms] = useState<Room[]>([])
    const [isLoading, setIsLoading] = useState(false)

    async function getRoomList() {
        setIsLoading(true)
        try {
            const rooms = await getRooms()
            setRooms(rooms)
        } catch (err) {
            console.log(err)
            setIsLoading(false)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        getRoomList()
    }, [])


    return (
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
                    onClick={getRoomList}
                    disabled={isLoading}
                >
                    {isLoading
                        ? "Loading..."
                        : "Refresh"}
                </button>

            </div>

            <div className="rooms">



                {isLoading && (
                    <div className="empty-state">
                        <p>Loading rooms...</p>
                    </div>
                )}


                {!isLoading &&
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


                {!isLoading &&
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
                                onClick={() => {
                                    selectRoom("")
                                    selectRoom(room.roomId)
                                }}
                            >
                                Select
                            </button>

                        </div>

                    ))}

            </div>

        </section >

    )
}