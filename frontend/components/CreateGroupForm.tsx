'use client';
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Form from "./Form";

type Permission = {
    id: number;
    name: string;
};

type Data = {
    group_name: string;
    permissions: Permission[];
};

type MessageState = { type: 'success' | 'error'; text: string } | null;

export default function CreateGroupForm() {
    const [form, setForm] = useState<Data>({ group_name: "", permissions: [] });
    const [message, setMessage] = useState<MessageState>(null);
    const [waiting, setWaiting] = useState<boolean>(false);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const router = useRouter();

    useEffect(() => {
        const fetchGroupPermissionOptions = async () => {
            const res = await fetch('http://localhost:8000/permissions', {
                credentials: 'include',
            });
            const data = await res.json();
            if (res.ok) {
                setPermissions(data.permissions);  // Ensure data.permissions is an array of {id, name}
            }
        };
        fetchGroupPermissionOptions();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, permission: Permission) => {
        const { checked } = e.target;
        setForm((prev) => {
            const updatedPermissions = checked
                ? [...prev.permissions, permission]  // Add Permission object
                : prev.permissions.filter((perm) => perm.id !== permission.id);  // Remove Permission object by ID

            return { ...prev, permissions: updatedPermissions };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setWaiting(true);

        try {
            const res = await fetch("http://localhost:8000/group/create/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'X-CSRFToken': Cookies.get('csrftoken') || '',
                },
                credentials: "include",
                body: JSON.stringify(form),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || errorData.error || 'Failed to create group');
            }

            const data = await res.json();
            alert(`${data.detail || 'Group created successfully!'}`);
            setForm({ group_name: "", permissions: [] });
            router.push('/reports/add');

        } catch (error) {
            console.error('Submission error:', error);
            alert(`Error creating group: ${error instanceof Error ? error.message : String(error)}`);
        }

        setWaiting(false);
    };

    const handleSelectAll = () => {
    if (form.permissions.length === permissions.length) {
        // Deselect all
        setForm((prev) => ({ ...prev, permissions: [] }));
    } else {
        // Select all
        setForm((prev) => ({ ...prev, permissions: [...permissions] }));
    }
};

    const isChecked = (id: number) => form.permissions.some(perm => perm.id === id);

    return (
        <>
            <Form formHandler={handleSubmit}>
                <div>
                    <h2 className="text-xl font-semibold mb-4">Name</h2>
                    <input
                        type="text"
                        id="group_name"
                        name="group_name"
                        placeholder="Name"
                        value={form.group_name}
                        onChange={handleChange}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <div>
                    <div className="flex justify-between items-center my-5">
                        <h2 className="text-xl font-semibold">Permissions</h2>
                        <button
                            type="button"
                            onClick={handleSelectAll}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition mx-5"
                        >
                            {form.permissions.length === permissions.length ? 'Deselect All' : 'Select All'}
                        </button>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        {permissions.map((perm) => (
                            <label key={perm.id} className="inline-flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    value={perm.id}
                                    checked={isChecked(perm.id)}
                                    onChange={(e) => handleCheckboxChange(e, perm)}
                                    className="w-5 h-5 accent-blue-600 rounded"
                                />
                                <span className="text-gray-800">{perm.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end mt-5">
                    <button
                        type="submit"
                        className="w-24 py-2 px-4 bg-primary text-white font-semibold rounded-xl shadow-md hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition ease-in-out duration-200"
                    >
                        Submit
                    </button>
                </div>
            </Form>
        </>
    );
}
