'use client';

import { useState } from 'react';
import Form from './Form';
import Cookies from 'js-cookie';

const MenuGroup = () => {
    const [formData, setFormData] = useState({
        name: '',
        icon: '',
    });
    const [waiting, setWaiting] = useState<boolean>(false);

    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Clear error when user starts typing
        setErrors((prev) => ({
            ...prev,
            [name]: '',
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        let validationErrors: { [key: string]: string } = {};

        if (!formData.name.trim()) {
            validationErrors.name = 'Name is required';
        }

        if (!formData.icon.trim()) {
            validationErrors.icon = 'Icon is required';
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setWaiting(true);
    try {
      const res = await fetch("http://localhost:8000/menu/group/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || (data && data.error && data.detail)) {
        // setMessage({ type: 'error', text: data.error || "Failed to connect to the database" });
        console.log(res.json)
      } else {
        // setMessage({ type: 'success', text: data.detail || "Connected successfully!" });
        console.log(res.text)
      }
    } catch (err: any) {
    //   setMessage({ type: 'error', text: "Failed to connect to the database" });
        console.log(err)
    }
    setWaiting(false);

        // Reset form after submission
        setFormData({ name: '', icon: '' });
    };

    return (
        <div>
            <h1 className="text-lg py-4 font-semibold">Menu Group</h1>
            <Form formHandler={handleSubmit}>
                <div className="flex gap-4">
                    <div className="w-1/2">
                        <label className="block mb-2 text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`w-full p-2.5 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div className="w-1/2">
                        <label className="block mb-2 text-sm font-medium text-gray-700">Icon</label>
                        <input
                            type="text"
                            name="icon"
                            value={formData.icon}
                            onChange={handleChange}
                            className={`w-full p-2.5 border ${errors.icon ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                        />
                        {errors.icon && <p className="text-red-500 text-xs mt-1">{errors.icon}</p>}
                    </div>
                </div>

                <div className="mt-6">
                    <button
                        type="submit"
                        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition"
                    >
                        Add Menu Group
                    </button>
                </div>
            </Form>
        </div>
    );
};

export default MenuGroup;
