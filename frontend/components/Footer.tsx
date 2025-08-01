'use client';
export default function Footer() {
    return (
        <footer className="bg-gray-200 py-3 text-gray-700 fixed bottom-0 left-0 w-full border-t text-center text-sm">
          <div>
            <p>&copy; {new Date().getFullYear()} <a href="https://www.sct.com.np" target="_blank" className="text-primary hover:underline ml-1">Smart Choice Technologies Ltd.</a> All rights reserved.</p>
          </div>
        </footer>
    )
}