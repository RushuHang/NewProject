"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const encrypted = searchParams.get('e');
    if (encrypted) {
      const sendEncryptedData = async () => {
        try {
          const response = await fetch('http://localhost:8000/hub-login/', {
            method: 'POST',
            credentials: 'include', // Important for cookies
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ encrypted }),
          });

          if (response.ok) {
            const statusResp = await fetch('/api/auth/status', {
              credentials: 'include',
            });
            const data = await statusResp.json();
            setIsLoggedIn(data.isLoggedIn);
            router.replace('/dashboard');
          } else {
            console.error('Hub login failed');
            setIsLoggedIn(false);
          }
        } catch (err) {
          console.error('Error sending encrypted login:', err);
        }
      };

      sendEncryptedData();
    }
  }, [searchParams, router]);

  if (!isLoggedIn) {
    // redirect("/auth/login");
  }

  return (
    <>
    <main>
      {/* <Sidebar /> */}
    </main>
</>
  );
}
