'use client';
import {useState, useRef} from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';


export default function Signup() {
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const router = useRouter();

  const signupHandler =  async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if(submitting.current) return;
    submitting.current = true;

    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    const name = formData.get('name');
    const password = formData.get('password');

    await fetch('http://localhost:8000/csrf/', {
      credentials: 'include',
    });


    await fetch('http://localhost:8000/user/register/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': Cookies.get('csrftoken') || '',
      },
      credentials: 'include', 
      body: JSON.stringify({ email, password, name }),
    })
    .then((response) => {
      if (!response.ok) {
        throw new Error('Login failed');
      }
      setLoading(false);
      router.push('/reports')
    })

    submitting.current = false;
  }
  

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6 text-center">Sign Up</h1>
        <form onSubmit={signupHandler}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              Full Name or Name of Organization
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-800 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Sign Up
          </button>
        </form>
        <p className="mt-4 text-sm text-center">
          Already have an account?{" "}
          <a href="/auth/login" className="text-blue-600 hover:underline">
            Login
          </a>
        </p>
      </div>
    </main>
  );
}