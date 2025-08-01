'use client';

import { useAddReport } from '@/contexts/AddReportContext';
import { QueryBuilder, QueryParam } from '@/utils/queryBuilder'; // Make sure this imports the types only if needed
import { parseSqlPlaceholders } from '@/utils/queryParser';
import { SqlType, sqlTypeToInputType } from '@/utils/sqlTypeMapper';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import Form from './Form';

export default function ReportQueryParameters({ isActive }: { isActive: boolean }) {
  const router = useRouter();
  const {
    query,
    setQuery,
    paramConfigs,
    setParamConfigs,
    infoValues,
  } = useAddReport();

  const selectedConnection = infoValues.connection as { id: number; vendor: string } | undefined;

  const keys = useMemo(() => parseSqlPlaceholders(query || ''), [query]);

  const blank = (k: string): QueryParam => ({
    key: k,
    type: 'varchar',
    value: '',
  });

  const [params, setParams] = useState<QueryParam[]>(paramConfigs.length ? paramConfigs : keys.map(blank));
  const [collapse, setCollapse] = useState(true);

  useEffect(() => {
    const map = new Map(params.map((p) => [p.key, p]));
    const merged = keys.map((k) => map.get(k) ?? blank(k));
    setParams(merged);
  }, [keys]);

  useEffect(() => {
    setParamConfigs(params);
  }, [params, setParamConfigs]);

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

  // Use QueryBuilder to build prepared query and values
  const { sql: prepared, values } = useMemo(() => {
    if (!infoValues.query) return { sql: '', values: {} };

    try {
      const builder = new QueryBuilder(infoValues.query, params);
      builder
        .handleLikeClauses()
        .handleLimitClause()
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
      return { sql: query, values: {} };
    }
  }, [query, params]);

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
      case 'date':
      case 'time':
      case 'datetime-local':
      case 'text':
        return baseInput({
          value: p.value ?? '',
          onChange: (e: any) => edit(i, 'value', e.target.value),
        });
      default:
        return baseInput({
          value: String(p.value ?? ''),
          onChange: (e: any) => edit(i, 'value', e.target.value),
        });
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedConnection) {
      alert('Please select a connection first.');
      return;
    }

    // Filter out empty parameters
    const filteredParams = params.filter(
      (p) => p.value !== undefined && p.value !== null && p.value !== '',
    );

    // Build parameters object for backend
    const parameters = filteredParams.reduce((acc, p) => {
      acc[p.key] = {
        value: p.value,
        type: p.type,
      };
      return acc;
    }, {} as Record<string, { value: unknown; type: string }>);
    const requestData = {
      name: infoValues.project,
      sql_statement: infoValues.query,
      prepared_statement: prepared,
      connection: infoValues.connection?.id,
      parameters: parameters,
      menu: infoValues.selectedMenu?.id,
      submenu: infoValues.selectedSubMenu?.id
    };
    try {
      const res = await fetch('http://localhost:8000/report/create/', {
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
      alert(`${data.message}`);
      router.push('/reports');
    } catch (error) {
      console.error('Submission error:', error);
      alert(`Error submitting report: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  if (!isActive) return null;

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
                  <div className="w-full mb-2">
                    <label className="text-sm font-medium text-gray-700" htmlFor={p.key}>{p.key}</label>
                  </div>
                  <div className="flex w-full mb-2 ms-0">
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

        <div className="flex gap-4 mb-2">
          <button
            type="button"
            onClick={() => setCollapse(!collapse)}
            className="text-blue-600 underline"
          >
            {collapse ? 'Hide SQL' : 'Show SQL'}
          </button>
        </div>

        {collapse && (
          <>
            <div className="bg-gray-50 p-4 rounded border text-sm whitespace-pre-wrap mb-4">
              <p className="font-semibold mb-1">Prepared SQL:</p>
              <code className="text-blue-700 break-all">{prepared}</code>
            </div>
            <div className="bg-gray-50 p-4 rounded border text-sm whitespace-pre-wrap mb-4">
              <p className="font-semibold mb-1">Bound values:</p>
              <code className="text-emerald-700">{JSON.stringify(values, null, 2)}</code>
            </div>
          </>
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
    </>
  );
}
