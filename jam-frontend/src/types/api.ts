export interface ApiResponse<T> {
    message: string;
    data: T;
}

export interface CreateRoomResponse {
    roomId: string;
}
