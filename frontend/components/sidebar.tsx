'use client';

import Cookies from 'js-cookie';
import { Funnel } from 'lucide-react';
import { useEffect, useState } from 'react';
import MenuItem from './partials/menuItem';

type MenuItem = {
  name: string;
  url: string;
  icon?: string;
  order?: number;
  parent?: number;
  label?: string;
  children?: Array<MenuItem>;
};
type GroupedMenuItem = {
  id?: number;
  name: string;
  icon?: string;
  menu?: Array<MenuItem>;
};

export default function Sidebar() {
  const [menuItems, setMenuItems] = useState<GroupedMenuItem[]>([]);
  const [openParent, setOpenParent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const RecursiveFilter = (items: GroupedMenuItem[], query: string): GroupedMenuItem[] => {
  return items.reduce<GroupedMenuItem[]>((acc, item) => {
    const filteredMenu = filterMenuItems(item.menu || [], query);

    if (item.name.toLowerCase().includes(query.toLowerCase()) || filteredMenu.length > 0) {
      acc.push({ ...item, menu: filteredMenu });
    }
    return acc;
  }, []);
};

const filterMenuItems = (items: MenuItem[], query: string): MenuItem[] => {
  return items.reduce<MenuItem[]>((acc, item) => {
    const filteredChildren = filterMenuItems(item.children || [], query);
    const matches = item.name.toLowerCase().includes(query.toLowerCase());

    if (matches || filteredChildren.length > 0) {
      acc.push({ ...item, children: filteredChildren });
    }
    return acc;
  }, []);
};


  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const response = await fetch('http://localhost:8000/menu', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': Cookies.get('csrftoken') || '',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          // console.log('Menu items fetched successfully:', data);
          // setMenuItems(data);
          setMenuItems(normalizeMenuData(data));
        } else {
          console.warn('Invalid menu data format, using mock data');
        }
      } catch (error) {
        console.error('Failed to fetch menu items, using mock data:', error);
      }
    };

    fetchMenuItems();
  }, []);

 const normalizeMenuData = (data: any[]): GroupedMenuItem[] => {
  return data.map(item => ({
    id: item.id,
    name: item.name,
    icon: item.icon,
    menu: (item.menus || []).map((menuItem: any) => ({
      name: menuItem.name,
      url: menuItem.url || "#",
      icon: menuItem.icon,
      order: menuItem.order,
      children: menuItem.children || []
    }))
  }));
};


  const handleToggle = (url: string) => {
    setOpenParent(prev => (prev === url ? null : url));
  };

  return (
    <aside className="w-1/6 min-h-screen bg-gray-100 text-gray-800 p-4 overflow-y-auto shadow-lg select-none border-r fixed">
      {/* Center: Search Bar */}
      <div className="flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white">
        <Funnel className="h-4 w-4 text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Filter menu..."
          className="flex-1 outline-none bg-transparent text-sm text-gray-700 placeholder:text-gray-500"
          autoComplete="off"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <nav className="space-y-1">
        {RecursiveFilter(menuItems, searchQuery).map(item => (
  <MenuItem
    key={item.id || item.name}
    name={item.name}
    icon={item.icon}
    children={item.menu}
  />
))}

      </nav>
    </aside>
  );
}