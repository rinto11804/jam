import { createContext, useContext, useRef, type PropsWithChildren } from "react";


interface WebSocketContextProps {
    socket: WebSocket | null
    connect: (ws: WebSocket, roomId: string, username: string) => void
    sendMessage: (message: any) => void
}


const WebSocketContext = createContext<WebSocketContextProps | null>(null);


interface WebsocketProviderProps extends PropsWithChildren { }

export function WebSocketProvider({ children }: WebsocketProviderProps) {

    const socket = useRef<WebSocket>(null)

    const connect = (ws: WebSocket, roomId: string, username: string) => {
        if (socket.current && socket.current?.readyState === WebSocket.OPEN) return
        socket.current = ws

        ws.onopen = () => {
            ws.send(
                JSON.stringify({
                    roomId: roomId,
                    username,
                })
            );

        };

        ws.onerror = (event) => {
            console.error("WebSocket error:", event);
        };

        ws.onclose = () => {
            console.log("WebSocket disconnected");
        };
    }

    const sendMessage = (data: any) => {
        if (socket.current && socket.current.readyState === WebSocket.OPEN) {
            socket.current.send(JSON.stringify(data));
        }
    }

    const ws = {
        socket: socket.current,
        connect,
        sendMessage
    }


    return (
        <WebSocketContext.Provider value={ws}>
            {children}
        </WebSocketContext.Provider>
    );
}

export function useSocket() {
    const ctx = useContext(WebSocketContext);
    if (!ctx) throw new Error("useSocket outside WebSocketProvider");
    return ctx;
}