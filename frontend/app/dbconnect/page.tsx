'use client'

import Form from "@/components/Form";
import Input from "@/components/Input";
import Select from "@/components/Select";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type DbConnectionConfig = {
  connection_name: string;
  name: string;
  vendor: string;
  host: string;
  port: number;
  user: string;
  password: string;
};

type MessageState = { type: 'success' | 'error'; text: string } | null;

export default function Connect() {

  const [form, setForm] = useState<DbConnectionConfig>({
    connection_name: "",
    name: "",
    vendor: "",
    host: "",
    port: 5432,
    user: "",
    password: "",
  });

  const [message, setMessage] = useState<MessageState>(null);
  const [waiting, setWaiting] = useState<boolean>(false);
  const [vendorOptions, setVendorOptions] = useState<{ value: string; label: string }[]>([]);

  const router = useRouter();
  useEffect(() => {
    const fetchConnectionOptions = async () => {
      const res = await fetch('http://localhost:8000/connection/connection-options', {
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setVendorOptions(data);
      }
    };
    fetchConnectionOptions();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [id === "database" ? "user" : id]: id === "port" ? Number(value) : value,
    }));
    console.log("Form updated:", { ...form, [id]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaiting(true);
    try {
      await fetch('http://localhost:8000/csrf/', {
        credentials: 'include',
      });
      const res = await fetch("http://localhost:8000/connection/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || (data && data.error && data.detail)) {
        setMessage({ type: 'error', text: data.error || "Failed to connect to the database" });
      } else {
        setMessage({ type: 'success', text: data.detail || "Connected successfully!" });
        router.push("/reports/add");
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: "Failed to connect to the database" });
    }
    setWaiting(false);
  };


  return (
    <>
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Connect to Database</h1>
      {message && (
        <div className={`mb-4 p-3 rounded ${message.type === 'error' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-green-100 text-green-700 border-green-300'}`}>
          {message.text}
        </div>
      )}
      <Form formHandler={handleSubmit}>
        <div className="">
           <Input type="text" label="Connection Name" name="connection_name" value={form.connection_name} onChange={handleChange}/>
        </div>
        <div className="">
          <Select
            label="Vendor"
            name="vendor"
            value={form.vendor}
            onChange={handleChange}
            options={vendorOptions} />
        </div>
        <div className="flex gap-4">
          <div className="w-1/3">
           <Input type="text" label="Host" name="host" value={form.host} onChange={handleChange}/>
          </div>
          <div className="w-1/3">
           <Input type="text" label="Port Number" name="port" value={form.port} onChange={handleChange}/>
          </div>
          <div className="w-1/3">
           <Input type="text" label="Database Name" name="name" value={form.name} onChange={handleChange}/>
          </div>
        </div>
        <div>
           <Input type="text" label="User Name" name="user" value={form.user} onChange={handleChange}/>
        </div>
        <div>
           <Input type="password" label="Password" name="password" value={form.password} onChange={handleChange}/>

        </div >
        <div className="flex items-center">
          <input id="terms" type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" required />
          <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
            I agree with the <a href="#" className="text-blue-600 hover:underline">terms and conditions</a>
          </label>
        </div>
        <div className="flex justify-start">
          <button
            type="submit"
            disabled={waiting}
            className={`w-1/4 py-2 px-4 rounded-xl font-semibold transition-all duration-300 ease-in-out
              ${waiting
                ? 'bg-primary cursor-not-allowed text-white shadow-inner'
                : 'bg-primary text-white hover:bg-secondary shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 cursor-pointer'}`}
          >
            {waiting ? 'Connecting...' : 'Connect'}
          </button>
        </div>
      </Form>
    </>
  )
}