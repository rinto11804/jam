import { useRef } from 'react'
import { Quickdraw, Store, type QuickdrawRef } from '@quickdrawjs/react'
import '@quickdrawjs/core/quickdraw.css'
import { useSocket } from '../hooks/use-websocket'

export default function DrawBoard() {

    const board = useRef<QuickdrawRef>(null)
    const { sendMessage } = useSocket()

    return (
        <>
            <div style={{ display: 'flex', width: '100%', height: "70vh" }}>
                <Quickdraw
                    ref={board}
                    autoFit
                    grid='dots'
                    onChange={(diff, source) => source === 'user' && sendMessage(diff)}
                />
            </div>
        </>
    )
}