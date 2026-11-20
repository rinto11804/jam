import type { ApiResponse, CreateRoomResponse } from "../types/api";
import type { Room } from "../types/room";
import { BASE_URL } from "../utils/constants";

export async function getRooms() {
    const res = await fetch(`${BASE_URL}/rooms/all`);

    if (!res.ok) {
        throw new Error("failed to get the rooms")
    }

    const response = await res.json();

    const rooms = response.data as Record<string, Room>

    return Object.values(rooms)
}

export async function createRoomByUsername() {
    const res = await fetch(
        `${BASE_URL}/rooms`,
        {
            method: "POST",
        }
    );

    if (!res.ok) {
        throw new Error("Failed to create room.");
    }

    const response: ApiResponse<CreateRoomResponse> =
        await res.json();

    return response.data.roomId
}
