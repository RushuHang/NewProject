'use client';

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Cookies from "js-cookie";
import Input from "@/components/Input";
import { toast } from "react-hot-toast/headless";

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);


  const router = useRouter();
  
  const LoginHandler = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    //prevent multiple form submition
    if (submitting.current) return; 
    submitting.current = true;
    if (loading) return;

    setLoading(true);
    
    const formData = new FormData(event.currentTarget);
    const otp = formData.get('otp') as string;

    await fetch('http://localhost:8000/csrf/', {
      credentials: 'include',
    });


    await fetch('http://localhost:8000/user/login/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': Cookies.get('csrftoken') || '',
      },
      credentials: 'include', 
      body: JSON.stringify({ otp }),
    })
    .then((response) => {
      if (!response.ok) {
        toast.error('Wrong OTP');
        submitting.current = false;
        setLoading(false);
        return;
      }
      setLoading(false);
      router.push('/reports')
    })
  }

  return (
    <main className="flex min-h-screen bg-gray-100">
      <div className="bg-white mt-20 mx-auto min-w-max p-8 rounded shadow-md w-2/6 h-3/5">
        <h3 className="text-2xl font-bold mb-6 text-center place-self-start text-gray-500">Welcome to SCT-PSO!</h3>
        <form onSubmit={LoginHandler} className="space-y-4">
            <Input
                type="text"
                placeholder="Enter your OTP"
                label="OTP"
            />
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-secondary text-white py-2 rounded hover:bg-accent transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Login
          </button>
        </form>
      </div>
    </main>
  )
}