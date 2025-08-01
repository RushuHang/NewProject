'use client';

import Form from "@/components/Form";
import MenuGroup from "@/components/MenuGroup";
import { useEffect, useState } from "react";

import Cookies from "js-cookie";

type UserGroup = {
    id: number;
    name: string;
}

type MenuGroup = {
    id: number;
    name: string;
    icon: string;
}

const CreateMenu = () => {
    const [message, setMessage] = useState<string>('');
    const [userGroups, setUserGroups] = useState<UserGroup[]>([]);
    const [menuGroups, setMenuGroups] = useState<MenuGroup[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        group: '',
        user_group: '',
        icon: '',
    });

    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const fetchUserGroups = async () => {
        const res = await fetch('http://localhost:8000/groups', {
            credentials: 'include',
        });
        const data = await res.json();
        if (res.ok) {
            setUserGroups(data.groups);
        }
    };


    const fetchMenuGroups = async () => {
        const res = await fetch('http://localhost:8000/menu/all', {
            credentials: 'include',
        });
        const data = await res.json();
        if (res.ok) {
            setMenuGroups(data);
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleMultiSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedValues = Array.from(e.target.selectedOptions, (option) => parseInt(option.value));
        const { name } = e.target;

        setFormData(prev => ({ ...prev, [name]: selectedValues }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: { [key: string]: string } = {};

        Object.entries(formData).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                if (value.length === 0) newErrors[key] = `${key} is required`;
            } else if (!value.trim()) {
                newErrors[key] = `${key} is required`;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            const res = await fetch("http://localhost:8000/menu/create/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'X-CSRFToken': Cookies.get('csrftoken') || '',
                },
                credentials: "include",
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrors({ failed: "Failed to create menu" });
            } else {
                setMessage(`Menu ${formData.name} successfully!`);
            }
        } catch (err: any) {
            setErrors({ apiError: "Failed to communicate with the API" });
            alert(err)
        }
        // setFormData({
        //     name: '',
        //     group: '',
        //     user_group: '',
        //     icon: '',
        // });
    };

    useEffect(() => {
        fetchMenuGroups();
        fetchUserGroups();
    }, [])

    return (
        <div>
            {message && <p className="bg-green-100 text-green-800 border-green-400 font-semibold rounded-md">{message}</p>}
            <MenuGroup /><hr className="mt-5 h-1 bg-gray-100" />
            <div className=" mt-5">
                <h1 className="text-lg py-4 font-semibold">Menu</h1>
                <Form formHandler={handleSubmit}>
                    <div className="flex gap-4">
                        <div className="w-1/3">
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
                        <div className="w-1/3">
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
                        <div className="w-1/3">
                            <label className="block mb-2 text-sm font-medium text-gray-700">Menu Group</label>
                            <select
                                name="group"
                                value={formData.group}
                                onChange={handleChange}
                                className={`w-full p-2.5 border ${errors.group ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                            >
                                <option value="">Select Menu Group</option>
                                {
                                    menuGroups?.map(group => (
                                        <option key={group.id} value={group.id}> {group.name} </option>
                                    ))
                                }
                            </select>
                            {errors.group && <p className="text-red-500 text-xs mt-1">{errors.group}</p>}
                        </div>
                    </div>

                    <div className="flex gap-4 mt-4">
                        <div className="w-1/3">
                            <label className="block mb-2 text-sm font-medium text-gray-700">User Group</label>
                            <select
                                multiple
                                name="user_group"
                                value={formData.user_group}
                                onChange={handleMultiSelectChange}
                                className={`w-full p-2.5 border ${errors.user_group ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                            >
                                {
                                    userGroups.map(group => (
                                        <option key={group.id} value={group.id}>
                                            {group.name}
                                        </option>
                                    ))
                                }
                            </select>


                            {errors.user_group && <p className="text-red-500 text-xs mt-1">{errors.user_group}</p>}
                        </div>
                    </div>

                    <div className="mt-6">
                        <button
                            type="submit"
                            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition"
                        >
                            Add Menu
                        </button>
                    </div>
                </Form>
            </div>
        </div>
    );
};

export default CreateMenu;
