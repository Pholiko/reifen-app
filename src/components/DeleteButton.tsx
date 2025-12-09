'use client'

import React from 'react'

type DeleteButtonProps = {
    label?: string
    confirmMessage?: string
}

export default function DeleteButton({
    label = 'Löschen',
    confirmMessage = 'Sind Sie sicher?'
}: DeleteButtonProps) {
    return (
        <button
            type="submit"
            className="btn"
            style={{ backgroundColor: '#EF4444', color: 'white' }}
            onClick={(e) => {
                if (!window.confirm(confirmMessage)) {
                    e.preventDefault()
                }
            }}
        >
            {label}
        </button>
    )
}
