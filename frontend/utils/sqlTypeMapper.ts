
export type SqlType =
  | 'varchar'
  | 'number'
  | 'date'
  | 'datetime'
  | 'time'
  | 'boolean'
  | 'array';

export type Dialect = 'mysql' | 'postgres' | 'oracle' | 'mssql';

type TypeMapping = {
  [key in Dialect]: { [sqlType in SqlType]?: string }
};

export const SQL_TYPE_MAP: TypeMapping = {
  mysql: {
    varchar: 'VARCHAR',
    number: 'DECIMAL', // or INT, FLOAT based on your use-case
    date: 'DATE',
    datetime: 'DATETIME',
    boolean: 'BOOLEAN',
    time: 'TIME',
    array: 'JSON', // MySQL 5.7+ supports JSON, or use TEXT for comma-separated
  },
  postgres: {
    varchar: 'character varying',
    number: 'numeric', // or integer, float
    date: 'date',
    datetime: 'timestamp with time zone',
    boolean: 'boolean',
    time: 'time',
    array: 'text[]', // PostgreSQL supports array types natively
  },
  oracle: {
    varchar: 'VARCHAR2',
    number: 'NUMBER',
    date: 'DATE',
    datetime: 'TIMESTAMP',
    boolean: 'NUMBER(1)',
    time: 'DATE',
    array: 'CLOB', // Oracle can use CLOB or custom types for arrays
  },
  mssql: {
    varchar: 'VARCHAR',
    number: 'DECIMAL', // or INT, FLOAT
    date: 'DATE',
    datetime: 'DATETIME',
    boolean: 'BIT',
    time: 'TIME',
    array: 'NVARCHAR(MAX)', // Store as JSON or comma-separated string
  },
};


// Maps SQL types to HTML input types for form rendering
// This is used in the frontend to render appropriate input fields for query parameters
export const sqlTypeToInputType: Record<SqlType, string> = {
  varchar: 'text',
  number: 'number',
  date: 'date',
  datetime: 'datetime-local',
  time: 'time',
  boolean: 'checkbox',
  array: 'text', // Use text input for array, can be enhanced to tags or multi-line
};

