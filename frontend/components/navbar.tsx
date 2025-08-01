'use client';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  // const [darkMode, setDarkMode] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // const toggleDarkMode = () => {
  //   setDarkMode(!darkMode);
  //   if (!darkMode) {
  //     document.documentElement.classList.add('dark');
  //   } else {
  //     document.documentElement.classList.remove('dark');
  //   }
  // };

  useEffect(() => {
    // const savedTheme = localStorage.getItem('theme');
    // if (savedTheme === 'dark') {
    //   document.documentElement.classList.add('dark');
    //   setDarkMode(true);
    // }

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // useEffect(() => {
  //   localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  // }, [darkMode]);

  const pathname = usePathname();
  if (pathname.startsWith('/auth')) {
    return null;
  }
  return (
    <>
      <div className="bg-white shadow-sm px-6 py-3 border-b">
        <div className="flex items-center justify-between">
          {/* Left: Logo */}
          <div className="flex items-center">
            <Image
              src="/sct-logo.svg"
              alt="User"
              width={40}
              height={40}
              className="rounded-full"
            />
          </div>

          {/* Right: Icons & Profile */}
          <div className="flex items-center gap-4">
            {/* Dark Mode Button */}
            {/* <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full"
              onClick={toggleDarkMode}
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-yellow-500" />
              ) : (
                <Moon className="h-4 w-4 text-gray-500" />
              )}
            </button> */}

            {/* Feature to be added */}
            {/* <button className="relative w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full">
              <Bell className="h-4 w-4 text-gray-500" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-orange-500 rounded-full"></span>
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-2 py-1 rounded-md hover:shadow-sm"
              >
                <User2Icon className='border border-gray-300 rounded-full w-8 h-8'/>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {isOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4">

                  <div className="py-2 space-y-2">
                    <DropdownItem icon={<User className="h-4 w-4" />} label="Edit profile" />
                    <DropdownItem icon={<Settings className="h-4 w-4" />} label="Account settings" />
                    <DropdownItem icon={<HelpCircle className="h-4 w-4" />} label="Support" />
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <DropdownItem icon={<LogOut className="h-4 w-4" />} label="Sign out"
                      onClick={() => { 
                        localStorage.removeItem('token');
                        router.push('/login');
                       }} />
                  </div>
                </div>
              )}
            </div> */}
          </div>
        </div>
      </div>
    </>
  );
}

function DropdownItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 w-full px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-all"
    >
      {icon}
      {label}
    </button>
  );
}