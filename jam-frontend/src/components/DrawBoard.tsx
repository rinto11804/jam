import { useRef } from 'react'
import { Quickdraw } from '@quickdrawjs/react'
import '@quickdrawjs/core/quickdraw.css'

export default function DrawBoard() {

    const ref = useRef(null)

    return (
        <>
            <div style={{ position: 'fixed', inset: 0 }}>
                <Quickdraw
                    ref={ref}
                    autoFit
                    grid='dots'
                    onChange={(diff, source, editor) => console.log(diff)}
                />
            </div>
        </>
    )
}