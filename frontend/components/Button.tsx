import React from 'react'

type ButtonProps = {
  children: React.ReactNode;
  type : 'button' | 'submit' | 'reset';
  className : string;
}

export default function Button({children, type }: ButtonProps) {
  return (
    <button>{children}</button>
  )
}
 <button
            type="submit"
            disabled={loading}
            className={`w-full bg-secondary text-white py-2 rounded hover:bg-accent transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Login
          </button>