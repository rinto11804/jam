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
        <section className="card">
            <div className="table">
                <table>
                    <thead>
                        <tr>
                            <th>SI.no</th>
                            <th>Room Id</th>
                            <th>Member Count</th>
                        </tr>
                    </thead>
                    <tbody>

                        {rooms.map((room, index) => (
                            <tr key={room.roomId}>
                                <td>{index + 1}</td>
                                <td>{room.roomId}</td>
                                <td><span className="badge" data-variant="success">{room.memberCount}</span></td>
                                <td>
                                    <button onClick={() => selectRoom(room.roomId)}>Select</button>
                                </td>
                            </tr>
                        ))
                        }

                    </tbody>
                </table>
            </div>
        </section >

    )
}