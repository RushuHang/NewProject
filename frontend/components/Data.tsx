import { useEffect, useMemo, useState } from 'react';
import Form from './Form';
import { SqlType, sqlTypeToInputType } from '@/utils/sqlTypeMapper';
import { QueryBuilder, QueryParam } from '@/utils/queryBuilder';
import { parseSqlPlaceholders } from '@/utils/queryParser';
import Cookies from 'js-cookie';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

type ReportData = {
  previous: string | null;
  next: string | null;
  data: Record<string, unknown>[];
};

type Report = {
  id: number | null;
  name: string | null;
  sql_statement: string | null;
  connection: number | null;
};

export default function DataTable({ reportId }: { reportId: number }) {
  const [report, setReport] = useState<Report>({
    id: null,
    name: null,
    sql_statement: null,
    connection: null,
  });

  const [params, setParams] = useState<QueryParam[]>([]);
  const [reportData, setReportData] = useState<ReportData>({
    previous: null,
    next: null,
    data: [],
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [maxFetchedLimit, setMaxFetchedLimit] = useState(10);

  const filteredData = searchTerm.trim()
    ? reportData.data.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(searchTerm.trim().toLowerCase()),
      ),
    )
    : reportData.data;

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / limit);
  const startItem = offset + 1;
  const endItem = Math.min(offset + limit, totalItems);
  const isPreviousDisabled = currentPage === 1;
  const isNextDisabled = currentPage >= totalPages;


  useEffect(() => {
    const fetchReport = async () => {
      const res = await fetch(`http://localhost:8000/report/${reportId}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setReport(data);
      }
    };
    fetchReport();
  }, [reportId]);

  useEffect(() => {
    if (offset + limit > maxFetchedLimit) {
      const parameters = filteredParams.reduce((acc, p) => {
        acc[p.key] = { value: p.value, type: p.type };
        return acc;
      }, {} as Record<string, { value: unknown; type: string }>);

      fetchReportData(prepared, parameters);
    }
  }, [limit, offset]);

  const keys = useMemo(() => parseSqlPlaceholders(report.sql_statement || ''), [report]);

  useEffect(() => {
    const blank = (k: string): QueryParam => ({ key: k, type: 'varchar', value: '' });
    const map = new Map(params.map((p) => [p.key, p]));
    const merged = keys.map((k) => map.get(k) ?? blank(k));
    setParams(merged);
  }, [keys]);

  const edit = (i: number, field: keyof QueryParam, value: unknown) =>
    setParams((prev) =>
      prev.map((p, idx) =>
        idx === i
          ? {
            ...p,
            [field]: value,
          }
          : p,
      ),
    );

  const filteredParams = params.filter(
    (p) => p.value !== undefined && p.value !== null && p.value !== '',
  );

  const { sql: prepared, values } = useMemo(() => {
    if (!report.sql_statement) return { sql: '', values: {} };
    try {
      const builder = new QueryBuilder(report.sql_statement, params);
      builder
        .handleLimitClause()
        .handleLikeClauses()
        .handleInClause()
        .handleBetweenClause()
        .handleCaseStatement()
        .handleComparisonOperators()
        .handleDirectEquals()
        .handleFallbackComparisons()
        .replaceSimplePlaceholders()

      return builder.build();
    } catch (error) {
      console.error('QueryBuilder error:', error);
      return { sql: report.sql_statement, values: {} };
    }
  }, [report, params]);

  const fetchReportData = async (
    prepared: string,
    parameters: Record<string, { value: unknown; type: string }>,
    customLimit?: number,
    customOffset?: number
  ) => {
    const fetchLimit = customLimit ?? limit;
    const fetchOffset = customOffset ?? offset;
    const requestData = {
      prepared_statement: prepared,
      parameters,
      limit: fetchLimit,
      offset: fetchOffset,
    };

    try {
      const res = await fetch(`http://localhost:8000/report/${reportId}/data`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
        body: JSON.stringify(requestData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to submit report');
      }

      const data = await res.json();
      setReportData((prevData) => {
        const combinedData = [...prevData.data];
        data.data.forEach((record: Record<string, unknown>, idx: number) => {
          const i = fetchOffset + idx;
          combinedData[i] = record;
        });
        return { ...data, data: combinedData };
      });

      if (fetchLimit + fetchOffset > maxFetchedLimit) {
        setMaxFetchedLimit(fetchLimit + fetchOffset);
      }
    } catch (error) {
      alert(`Error generating report: ${error instanceof Error ? error.message : String(error)}`);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parameters = filteredParams.reduce((acc, p) => {
      acc[p.key] = {
        value: p.value,
        type: p.type,
      };
      return acc;
    }, {} as Record<string, { value: unknown; type: string }>);

    const requestData = {
      prepared_statement: prepared,
      parameters,
      limit,
      offset,
    };

    try {
      const res = await fetch(`http://localhost:8000/report/${reportId}/data`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': Cookies.get('csrftoken') || '',
        },
        body: JSON.stringify(requestData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to submit report');
      }

      const data = await res.json();
      setReportData(data);
      setCurrentPage(1);
      setSearchTerm('');
    } catch (error) {
      alert(`Error generating report: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handleLimitChange = (e: { target: { value: any; }; }) => {
    const newLimit = Number(e.target.value);
    const newOffset = 0;

    if (newLimit + newOffset > maxFetchedLimit) {
      const parameters = filteredParams.reduce((acc, p) => {
        acc[p.key] = { value: p.value, type: p.type };
        return acc;
      }, {} as Record<string, { value: unknown; type: string }>);

      fetchReportData(prepared, parameters, newLimit, newOffset);
    }

    setLimit(newLimit);
    setOffset(newOffset);
    setCurrentPage(1);
  }
  
  const handlePaginationNext = () => {
    const newPage = currentPage + 1;
    const newOffset = (newPage - 1) * limit;

    if (newOffset + limit > maxFetchedLimit) {
      const parameters = filteredParams.reduce((acc, p) => {
        acc[p.key] = { value: p.value, type: p.type };
        return acc;
      }, {} as Record<string, { value: unknown; type: string }>);

      fetchReportData(prepared, parameters);
    }

    setCurrentPage(newPage);
    setOffset(newOffset);
  }

  const exportToCSV = () => {
    if (!reportData) {
      alert('No report data to export.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(reportData.data);
    const csvData = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });

    saveAs(blob, 'report.csv');
  };

  const exportToExcel = () => {
    if (!reportData) {
      alert('No report data to export.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(reportData.data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    saveAs(blob, 'report.xlsx');
  };


  const renderInput = (p: QueryParam, i: number) => {
    const inputType = sqlTypeToInputType[p.type as SqlType];
    const baseInput = (props: any) => (
      <input
        type={inputType}
        className="w-2/3 border border-e-0 me-0 border-gray-300 rounded-s-lg p-3 focus:outline-none"
        {...props}
      />
    );

    switch (inputType) {
      case 'checkbox':
        return (
          <input
            type="checkbox"
            checked={Boolean(p.value)}
            onChange={(e) => edit(i, 'value', e.target.checked)}
            className="h-5 w-2/3 mx-auto text-blue-600 focus:ring-2 border-gray-300 rounded-s-lg"
          />
        );
      case 'number':
        return baseInput({
          value: p.value ?? '',
          onChange: (e: any) => edit(i, 'value', e.target.valueAsNumber),
        });
      default:
        return baseInput({
          value: String(p.value ?? ''),
          onChange: (e: any) => edit(i, 'value', e.target.value),
        });
    }
  };

  return (
    <>
      <Form formHandler={handleSubmit}>
        <p className="text-xl font-semibold mb-2">Report Parameters</p>
        <hr className="h-0.5 bg-gray-400 mb-4" />

        {keys.length === 0 ? (
          <p className="mb-4 text-gray-700">No parameters detected in the SQL query.</p>
        ) : (
          <form className="w-full space-y-4">
            <div className="grid grid-cols-2 gap-x-12">
              {params.map((p, i) => (
                <div key={p.key}>
                  <label className="text-sm font-medium text-gray-700" htmlFor={p.key}>
                    {p.key}
                  </label>
                  <div className="flex w-full mb-2">
                    {renderInput(p, i)}
                    <select
                      className="w-1/3 border border-s-0 rounded-e-lg border-gray-300 bg-gray-100 p-3 focus:outline-none"
                      value={p.type}
                      onChange={(e) => edit(i, 'type', e.target.value as SqlType)}
                    >
                      {Object.keys(sqlTypeToInputType).map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </form>
        )}

        <div className="text-right">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue transition"
          >
            Submit
          </button>
        </div>
      </Form>

      <div className="overflow-x-auto mt-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-800">Data Table</h1>
          <div className='flex gap-4'>
            <button type="button" onClick={exportToCSV}
              className='p-2 rounded-md bg-primary hover:bg-secondary text-white'>
              Export CSV
            </button>
            <button type="button" onClick={exportToExcel}
              className='p-2 rounded-md bg-primary hover:bg-secondary text-white'>
              Export Excel
            </button>
          </div>
          <input
            type="text"
            placeholder="Type here to filter..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 m-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {filteredData?.length > 0 ? (
          <>
            <table className="min-w-full border-separate border-spacing-y-2 text-left">
              <thead>
                <tr className="text-base uppercase bg-gray-100">
                  {Object.keys(filteredData[0]).map((key) => (
                    <th key={key} className="px-6 py-3 font-medium text-gray-600">
                      {key.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredData.slice(offset, offset + limit).map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t hover:bg-gray-50">
                    {Object.entries(row).map(([key, value]) => (
                      <td key={key} className="px-4 py-2">
                        {value === null || value === undefined
                          ? 'NULL'
                          : typeof value === 'string' && Date.parse(value) && !isNaN(Date.parse(value))
                            ? new Date(value).toLocaleString()
                            : String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between items-center mt-4">
              <div>
                Showing {startItem}–{endItem} of {totalItems}
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <label htmlFor="limit" className="mr-2 font-medium text-sm text-gray-700">Rows per page:</label>
                  <select
                    id="limit"
                    value={limit}
                    onChange={handleLimitChange}
                    className="p-1 border rounded bg-white"
                  >
                    {[10, 50, 100, 500].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>

                <button
                  disabled={isPreviousDisabled}
                  onClick={() => {
                    const newPage = currentPage - 1;
                    setCurrentPage(newPage);
                    setOffset((newPage - 1) * limit);
                  }}
                  className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
                >
                  Previous
                </button>

                <span>Page {currentPage} of {totalPages}</span>

                <button
                  disabled={isNextDisabled}
                  onClick={handlePaginationNext}
                  className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>

          </>
        ) : (
          <p className="text-gray-600">
            {reportData.data?.length === 0
              ? 'No data available'
              : 'No matching records found'}
          </p>
        )}
      </div>
    </>
  );
}
