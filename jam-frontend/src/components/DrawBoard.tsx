import { useEffect, useRef } from 'react'
import { Quickdraw, type QuickdrawRef } from '@quickdrawjs/react'
import '@quickdrawjs/core/quickdraw.css'
import { useSocket } from '../hooks/use-websocket'


export default function DrawBoard() {

    const board = useRef<QuickdrawRef>(null)
    const { socket, sendMessage } = useSocket()

    useEffect(() => {
        function readMessage() {
            if (!socket.current) return
            socket.current.onmessage = (event) => {
                const data = JSON.parse(event.data)
                console.log(data.content)
                board.current?.editor?.store.applyDiff(data.content, "remote")
            }
        }

        readMessage()
    }, [socket])


    return (
        <>
            <div style={{ display: 'flex', width: '100%', height: "70vh" }}>
                <Quickdraw
                    ref={board}
                    autoFit
                    watermark={false}
                    grid='dots'
                    onChange={(diff, source) => source === 'user' && sendMessage(diff)}
                />
            </div>
        </>
    )
}