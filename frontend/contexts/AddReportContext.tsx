'use client';

import { QueryParam } from '@/utils/queryBuilder';
import { Dialect } from '@/utils/sqlTypeMapper';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react';

type Step = 'info' | 'params';

export type Connection = {
  id: number;
  connection_name: string;
  vendor: Dialect;
};

export type Menu = {
  id: number;
  name: string;
  url: string;
  icon: string;
  order: number;
  children: Menu[];
};

type ReportGroup = {
  id: number;
  name: string;
};

export interface InfoValues {
  project?: string;
  query?: string;
  connection?: Connection;
  selectedMenu?: Menu;
  selectedSubMenu?: Menu;
}


interface AddReportCtx {
  connections: Connection[];
  setConnections: (c: Connection[]) => void;

  activeStep: Step;
  setActiveStep: (s: Step) => void;

  goInfo: () => void;
  goParams: () => void;

  query: string;
  setQuery: (q: string) => void;

  paramKeys: string[];
  setParamKeys: (k: string[]) => void;

  infoValues: InfoValues;
  setInfoValues: (v: InfoValues) => void;

  paramConfigs: QueryParam[];
  setParamConfigs: (c: QueryParam[]) => void;

  menus: Menu[];
  setMenus: (m: Menu[]) => void;
}

const Ctx = createContext<AddReportCtx | undefined>(undefined);

export function AddReportProvider({ children }: { children: ReactNode }) {
  const [activeStep, setActiveStep] = useState<Step>('info');
  const [paramKeys, setParamKeys] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  const [infoValues, setInfoValues] = useState<InfoValues>({});
  const [paramConfigs, setParamConfigs] = useState<QueryParam[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  // const [reportGroups, setReportGroups] = useState<ReportGroup[]>([]);

  const goInfo = useCallback(() => setActiveStep('info'), []);
  const goParams = useCallback(() => setActiveStep('params'), []);

  return (
    <Ctx.Provider
      value={{
        activeStep,
        setActiveStep,
        goInfo,
        goParams,
        query,
        setQuery,
        paramKeys,
        setParamKeys,
        infoValues,
        setInfoValues,
        paramConfigs,
        setParamConfigs,
        connections,
        setConnections,
        menus,
        setMenus,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAddReport() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAddReport must be used inside AddReportProvider');
  return ctx;
}
