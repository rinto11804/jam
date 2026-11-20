import { createContext, useContext, useRef, type PropsWithChildren } from "react";

interface WebSocketContextProps {
    socket: React.RefObject<WebSocket | null>
    connect: (ws: WebSocket, roomId: string, username: string) => void
    sendMessage: (message: any) => void
    close: () => void;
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

    }

    const close = () => {
        if (!socket.current || socket.current.readyState != WebSocket.CLOSED) return
        socket.current.onclose = () => {
            console.log("WebSocket disconnected");
        };

    }

    const sendMessage = (data: any) => {
        if (socket.current && socket.current.readyState === WebSocket.OPEN) {
            socket.current.send(JSON.stringify(data));
        }
    }


    const ws = {
        socket,
        connect,
        sendMessage,
        close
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