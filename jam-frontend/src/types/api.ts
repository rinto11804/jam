export interface ApiResponse<T> {
    message: string;
    data: T;
}

export interface CreateRoomResponse {
    roomId: string;
}


export interface MessageResponse {
    clientId: string;
    messageType: string;
    message: any;
}