import { createIcons, icons } from 'lucide';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FaCaretRight } from 'react-icons/fa';



// Define the MenuItem type for children
export type MenuItem = {
  name: string;
  icon?: string | null;
  url?: string;
  label?: string;
  children?: MenuItem[];
};

type MenuItemProps = {
  name: string;
  icon?: string | null;
  url?: string;
  label?: string;
  children?: MenuItem[];
  isOpen?: boolean;
  onToggle?: (url: string) => void;
  depth?: number; 
};

export default function MenuItem({ name, icon, url, label, children = [], isOpen = false, onToggle, depth = 0,}: MenuItemProps) {
  const hasChildren = children.length > 0;
  const [localIsOpen, setLocalIsOpen] = useState(isOpen);

  // const handleToggle = () => {
  //   if (hasChildren && onToggle && url) {
  //     onToggle(url);
  //     setLocalIsOpen(!localIsOpen); 
  //   }
  // };

   useEffect(() => {
    createIcons({ icons });
    setLocalIsOpen(isOpen);
  }, [isOpen]);

    const handleToggle = () => {
    if (hasChildren) {
      setLocalIsOpen(prev => !prev);
      // if (onToggle && url) onToggle(url);
    }
  };

  return (
    <>
      <div
        onClick={handleToggle}
        // className="flex items-center px-4 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer"
        className={`flex items-center px-4 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-primary transition-colors duration-200 cursor-pointer group`}
        style={{ paddingLeft: `${depth * 16 + 16}px` }}     
      >
        {icon && 
          <i data-lucide={`${icon}`} className='inline-flex items-center justify-center h-5 w-5 mr-3'></i>
        }
        {hasChildren ? (
          <span className="flex-1 flex items-center gap-2">
            {name}
            {label && (
              <span className="text-[10px] px-1 py-0.5 bg-orange-100 text-orange-600 rounded">
                {label}
              </span>
            )}
          </span>
        ) : (
          <Link href={url || "#"} className="flex-1 flex items-center gap-2" >
            {name}
            {label && (
              <span className="text-[10px] px-1 py-0.5 bg-orange-100 text-orange-600 rounded">
                {label}
              </span>
            )}
          </Link>   
        )}

        {hasChildren && (
          <FaCaretRight
            className={`ml-2 text-gray-500 group-hover:text-primary transform transition-transform duration-200 ${localIsOpen ? 'rotate-90' : ''
              }`}
          />
        )}
      </div>
      {hasChildren && localIsOpen && (
        <div className="pl-6 mt-1 space-y-1 overflow-hidden transition-all duration-300">
          {children.map(child => (
            <MenuItem
              key={child.url || child.name}
              name={child.name}
              icon={child.icon}
              url={child.url}
              children={child.children}
              isOpen={false} // Controlled by child's own toggle
              onToggle={child.children && onToggle ? (childUrl: any) => onToggle(childUrl) : undefined}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </>
  );
}