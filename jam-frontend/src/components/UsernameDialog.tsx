import { use, useState } from "react";

interface UsernameDialogProps {
    getUsername: (username: string) => void;
}

export function UsernameDialog({ getUsername }: UsernameDialogProps) {
    const [isOpen, setIsOpen] = useState<boolean>(true)
    const [username, setUsername] = useState("")

    const onSubmit = () => {
        getUsername(username)
        setIsOpen(false)
    }

    return (
        <dialog className="dialog" open={isOpen}>
            <div className="card">
                <label>
                    Username
                    <input
                        type="text"
                        name="username"
                        id="username"
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </label>

                <div className="card-footer">
                    <button onClick={() => setIsOpen(false)}>Close</button>
                    <button onClick={() => onSubmit()}>Submit</button>
                </div>
            </div>

        </dialog>
    )
}