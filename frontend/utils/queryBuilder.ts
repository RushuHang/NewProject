import { SqlType } from './sqlTypeMapper';

export interface QueryParam {
  key: string;
  type: SqlType;
  value: unknown;
}

export class QueryBuilder {
  private sql: string;
  private readonly paramMap: Map<string, QueryParam>;
  private readonly values: Record<string, unknown> = {};

  constructor(sqlTemplate: string, params: QueryParam[]) {
    this.sql = sqlTemplate;
    this.paramMap = new Map(
      params
        .filter(p => p.key) // even if value is null, include key
        .map(p => [p.key, p])
    );
  }

  private getParamValue(key: string): unknown {
    return this.paramMap.get(key)?.value;
  }

  private pushValue(key: string, value: unknown): string {
    const uniqueKey = this.ensureUniqueKey(key);
    this.values[uniqueKey] = value;
    return `:${uniqueKey}`;
  }

  private ensureUniqueKey(baseKey: string): string {
    let key = baseKey;
    let i = 1;
    while (this.values.hasOwnProperty(key)) {
      key = `${baseKey}_${i++}`;
    }
    return key;
  }

  public replaceSimplePlaceholders(): this {
    this.sql = this.sql.replace(/#(\w+)#/g, (_, key) => {
      const val = this.getParamValue(key);
      return val !== undefined && val !== null && val !== ''
        ? this.pushValue(key, val)
        : '1=1';
    });
    return this;
  }

  public handleLikeClauses(): this {
    this.sql = this.sql.replace(
      /\b(NOT\s+)?(ILIKE|LIKE)\s+(?:'[^']*')?#([a-zA-Z_][\w]*)#(?:[^']*')?/gi,
      (match, notClause, likeType, pattern, paramKey) => {
        const value = this.getParamValue(paramKey);
        if (!value) return notClause ? '1=1' : `${likeType} '%%'`;

        const resolved = pattern.replace(new RegExp(`#+${paramKey}#+`, 'g'), String(value));
        return `${notClause || ''}${likeType} ${this.pushValue(paramKey, resolved)}`;
      }
    );
    return this;
  }

  public handleInClause(): this {
    const regex = /\b(NOT\s+)?IN\s*\(\s*#(\w+)#\s*\)/gi;
    this.sql = this.sql.replace(regex, (_match, notKeyword, key) => {
      const value = this.getParamValue(key);
      if (!Array.isArray(value) || value.length === 0) return '1=1';

      const placeholders = value.map((v, i) => {
        const paramKey = `${key}_${i}`;
        this.values[paramKey] = v;
        return `:${paramKey}`;
      });

      return `${notKeyword ? 'NOT ' : ''}IN (${placeholders.join(', ')})`;
    });
    return this;
  }

  public handleBetweenClause(): this {
    const regex = /#(\w+)#\s+BETWEEN\s+#(\w+)#\s+AND\s+#(\w+)#/gi;
    this.sql = this.sql.replace(regex, (_match, colKey, startKey, endKey) => {
      const column = this.getParamValue(colKey);
      const start = this.getParamValue(startKey);
      const end = this.getParamValue(endKey);

      if (!column || !start || !end) return '1=1';

      const columnName = String(column).replace(/[^a-zA-Z0-9_]/g, '');
      return `${columnName} BETWEEN ${this.pushValue(startKey, start)} AND ${this.pushValue(endKey, end)}`;
    });
    return this;
  }

  public handleComparisonOperators(): this {
    this.sql = this.sql.replace(
      /(\b(?:AND|OR)\b\s*)?([\w."]+)\s*(=|!=|<>|>=|<=|>|<)\s*#+(\w+)#+/gi,
      (match, logicOp = '', column, operator, key) => {
        const value = this.getParamValue(key);
        if (value === undefined || value === null || value === '')
          return logicOp ? `${logicOp.trim()} 1=1` : '1=1';
        return `${logicOp}${column} ${operator} ${this.pushValue(key, value)}`;
      }
    );
    return this;
  }

  public handleDirectEquals(): this {
    this.sql = this.sql.replace(/\b([\w."]+)\s*=\s*#+(\w+)#+/gi, (_, column, key) => {
      const value = this.getParamValue(key);
      if (value === undefined || value === null || value === '') return '1=1';
      return `${column} = ${this.pushValue(key, value)}`;
    });
    return this;
  }

  public handleCaseStatement(): this {
    const caseRegex = /(CASE[\s\S]+?END)/gi;

    this.sql = this.sql.replace(caseRegex, (match) => {
      const paramRegex = /#(\w+)#/g;
      const params = [...match.matchAll(paramRegex)].map(([, key]) => key);

      // Check if any param inside the CASE has a usable value
      const providedParams = params.filter((param) => {
        const value = this.getParamValue(param);
        return value !== undefined && value !== null && value !== '';
      });

      // If no params have values, replace entire CASE block with 1=1
      if (providedParams.length === 0) {
        return '1=1';
      }

      // Else, replace only the provided params and neutralize others
      return match.replace(paramRegex, (_m, key) => {
        const value = this.getParamValue(key);
        if (value === undefined || value === null || value === '') {
          return 'NULL'; // fallback for unused parameters
        }
        return this.pushValue(key, value);
      });
    });

    return this;
  }


  public handleNestedExpressions(): this {
    const regex = /#(\w+)#/g;
    this.sql = this.sql.replace(regex, (_match, key) => {
      const value = this.getParamValue(key);
      if (value === undefined || value === null || value === '') return 'NULL';
      return this.pushValue(key, value);
    });
    return this;
  }

  public handleLimitClause(): this {
    this.sql = this.sql.replace(/(LIMIT\s*)#+(\w+)#+/gi, (_, prefix, key) => {
      const value = this.getParamValue(key);
      return value !== undefined && value !== null && value !== ''
        ? `${prefix}${this.pushValue(key, value)}`
        : '';
    });
    return this;
  }

  public handleFallbackComparisons(): this {
    this.sql = this.sql.replace(/(=|!=|<>|>=|<=|>|<)\s*#+(\w+)#+/gi, (_, operator, key) => {
      const value = this.getParamValue(key);
      return `${operator} ${this.pushValue(key, value)}`;
    });
    return this;
  }

  public build(): { sql: string; values: Record<string, unknown> } {
    return { sql: this.sql, values: this.values };
  }
}
