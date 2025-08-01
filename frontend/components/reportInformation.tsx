'use client';

import { Menu, useAddReport } from '@/contexts/AddReportContext';
import { parseSqlPlaceholders } from '@/utils/queryParser';
import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';

type FormField = {
  label: string;
  name: string;
  type: 'text' | 'select' | 'textarea';
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
};

export default function ReportInformation({ isActive }: { isActive: boolean }) {
  const {
    infoValues,
    setInfoValues,
    setParamKeys,
    goParams,
  } = useAddReport();

  const [menus, setMenus] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [query, setQuery] = useState<string>('');

  const [form, setForm] = useState<Record<string, unknown>>(() => ({
    ...infoValues,
  }));

  const fetchMenus = async () => {
    try {
      const response = await fetch(`http://localhost:8000/menu/`, {
        credentials: 'include',
        headers: {
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch menus');
      const data = await response.json();
      setMenus(data);
    } catch (error) {
      console.error('Error fetching menus:', error);
    }
  };

  const fetchConnections = async () => {
    try {
      const response = await fetch(`http://localhost:8000/connection/all`, {
        credentials: 'include',
        headers: {
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch connections');
      const data = await response.json();
      setConnections(data.results);
    } catch (error) {
      console.error('Error fetching connections:', error);
    }
  };

  const updateField = (name: string, value: unknown) => {
    const updated = { ...form, [name]: value };
    
    if (name === 'query') {
      setQuery(value as string);
    } 
    
if (name === 'connection_name') {
  const selected = connections.find((c) => c.connection_name === value);
  if (selected) {
    updated.connection = selected;
  }
}


if (name === 'menu') {
  const selectedMenu = menus.find((m) => String(m.id) === String(value));
  if (selectedMenu) {
    updated.selectedMenu = selectedMenu;
    updated.selectedSubMenu = undefined;
  }
}

if (name === 'submenu') {
  const selectedMenu = form.selectedMenu as Menu;
  if (selectedMenu?.children) {
    const selectedSubMenu = selectedMenu.children.find(
      (child:Menu) => String(child.id) === String(value)
    );
    if (selectedSubMenu) {
      updated.selectedSubMenu = selectedSubMenu;
    }
  }
}


    setForm(updated);
    setInfoValues(updated);
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const query = (form.query as string) ?? '';
    setParamKeys(parseSqlPlaceholders(query));
    goParams();
    console.log(form)
  };


  useEffect(() => {
    fetchConnections();
    fetchMenus();
  }, []);

  const selectedMenu = form.selectedMenu as any;

  const fields: FormField[] = [
    { label: 'Report Name', name: 'project', type: 'text', required: true },
    {
      label: 'Report Menu',
      name: 'menu',
      type: 'select',
      required: true,
      options: menus?.map((menu) => ({
        value: String(menu.id),
        label: menu.name,
      })),
    },
    {
      label: 'Report Sub Menu',
      name: 'submenu',
      type: 'select',
      required: selectedMenu?.children?.length > 0,
      options:
        selectedMenu?.children?.map((child: any) => ({
          value: String(child.id),
          label: child.name,
        })) ?? [],
    },
    {
      label: 'Connection Name',
      name: 'connection_name',
      type: 'select',
      required: true,
      options: connections?.map((conn) => ({
        value: conn.connection_name,
        label: conn.connection_name,
      })),
    },
    {
      label: 'Report Query',
      name: 'query',
      type: 'textarea',
      required: true,
    },
  ];

  if (!isActive) return null;

  return (
    <>
      <p className="text-xl font-semibold mb-2">Report Details</p>
      <hr className="h-0.5 bg-gray-300 mb-8" />

      <form onSubmit={handleNext} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((f) => (
          <div
            key={f.name}
            className={['text', 'textarea'].includes(f.type) ? 'md:col-span-2' : ''}
          >
            <label htmlFor={f.name} className="block text-sm font-medium mb-2">
              {f.label}
            </label>

            {f.type === 'text' && (
              <input
                id={f.name}
                name={f.name}
                type="text"
                required={f.required}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={(form[f.name] as string) || ''}
                onChange={(e) => updateField(f.name, e.target.value)}
              />
            )}

            {f.type === 'textarea' && (
              <textarea
                id={f.name}
                name={f.name}
                rows={4}
                required={f.required}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={(form[f.name] as string) || ''}
                onChange={(e) => updateField(f.name, e.target.value)}
              />
            )}

            {f.type === 'select' && (
              <select
                id={f.name}
                name={f.name}
                required={f.required}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={(form[f.name] as string) || ''}
                onChange={(e) => updateField(f.name, e.target.value)}
              >
                <option value="">Select {f.label}</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}

        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            className="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-300"
          >
            Next
          </button>
        </div>
      </form>
    </>
  );
}