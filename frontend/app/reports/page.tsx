'use client'

import ButtonWithIcon from "@/components/ButtonWithIcon";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";

type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

type Report = {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
};

type Connection = {
  id: number;
  connection_name: string;
};

export default function Reports() {
  const [reports, setReports] = useState<PaginatedResponse<Report>>({
    count: 0,
    next: null,
    previous: null,
    results: []
  });
  const [connections, setConnections] = useState<PaginatedResponse<Connection>>({
    count: 0,
    next: null,
    previous: null,
    results: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentReportPage, setCurrentReportPage] = useState(1);
  const [currentConnectionPage, setCurrentConnectionPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchReports = async (page = 1) => {
    try {
      const response = await fetch(`http://localhost:8000/report/?page=${page}&page_size=${pageSize}`, {
        credentials: 'include',
        headers: {
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch reports');
      }
      const data = await response.json();
      setReports(data);
      setCurrentReportPage(page);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchConnections = async (page = 1, pageSize = 10) => {
    try {
      const response = await fetch(
        `http://localhost:8000/connection/all?page=${page}&page_size=${pageSize}`,
        {
          credentials: 'include',
          headers: {
            'X-CSRFToken': Cookies.get('csrftoken') || '',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch connections');

      const data = await response.json();
      console.log(data)
      setConnections(data)
    } catch (error) {
      console.error('Error fetching connections:', error);
      throw error;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchReports(currentReportPage),
        fetchConnections(currentConnectionPage)
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleReportPageChange = (page: number) => {
    fetchReports(page);
  };

  const handleConnectionPageChange = (page: number) => {
    fetchConnections(page);
  };

  const PaginationControls = ({
    currentPage,
    totalItems,
    onPageChange,
    pageSize
  }: {
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSize: number;
  }) => {
    const totalPages = Math.ceil(totalItems / pageSize);

    return (
      <div className="flex items-center justify-between mt-4">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <>
      <ButtonWithIcon link="/reports/create" icon="pi-plus">Add Report</ButtonWithIcon>
      <div className="border my-5 p-5 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold text-gray-800">Reports</h1>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loading ? (
            <p>Loading reports...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <>
              <div>
                <table className="min-w-full border-separate border-spacing-y-2 text-left">
                <thead>
                  <tr className=" text-base uppercase">
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Created At</th>
                    <th className="px-6 py-3">Updated At</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.results.map((report) => (
                    <tr key={report.id} className="">
                      <td className="px-4 py-2 border-t">{report.name}</td>
                      <td className="px-4 py-2 border-t">{report.description}</td>
                      <td className="px-4 py-2 border-t">{new Date(report.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-2 border-t">{new Date(report.updated_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>

              <PaginationControls
                currentPage={currentReportPage}
                totalItems={reports.count}
                onPageChange={handleReportPageChange}
                pageSize={pageSize}
              />
            </>
          )}
        </div>
      </>
    );
}