"use client";
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "./AuthContext";
import type { DailyLog, Stage } from "@/lib/data";

export interface BiomarkerResult {
  id: string;
  name: string;
  value: string;
  unit: string;
  testedAt: string;
  loggedAt: string;
  flag?: string;
  inRange?: boolean;
}

export interface StageAssessment {
  id: string;
  stage: Stage;
  assessedAt: string;
  quizAnswers: number[];
  confidence: "low" | "medium" | "high";
}

export interface SupplementLog {
  id: string;
  name: string;
  startedAt: string;
  dose: string;
  notes: string;
}

export interface GPReportData {
  generatedAt: string;
  stage: Stage | null;
  periScores: number[];
  biomarkers: BiomarkerResult[];
  checkedTests: string[];
  recentSymptoms: string[];
  userName: string;
}

interface DBContextType {
  logs: DailyLog[];
  stageHistory: StageAssessment[];
  currentStage: Stage | null;
  biomarkers: BiomarkerResult[];
  supplements: SupplementLog[];
  checkedTests: string[];
  saveLog: (log: DailyLog) => void;
  saveStageAssessment: (a: StageAssessment) => void;
  saveBiomarker: (b: BiomarkerResult) => void;
  setCheckedTests: (tests: string[]) => void;
  generateGPReport: () => GPReportData;
  clearAll: () => void;
}

const DBContext = createContext<DBContextType | null>(null);

export function DBProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const prefix = user ? `hormoneiq_data_${user.id}` : null;

  const load = <T,>(key: string, fallback: T): T => {
    if (!prefix) return fallback;
    try {
      const v = localStorage.getItem(`${prefix}_${key}`);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  };

  const save = (key: string, value: unknown) => {
    if (!prefix) return;
    localStorage.setItem(`${prefix}_${key}`, JSON.stringify(value));
  };

  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [stageHistory, setStageHistory] = useState<StageAssessment[]>([]);
  const [biomarkers, setBiomarkers] = useState<BiomarkerResult[]>([]);
  const [supplements, setSupplements] = useState<SupplementLog[]>([]);
  const [checkedTests, setCheckedTestsState] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    setLogs(load("logs", []));
    setStageHistory(load("stages", []));
    setBiomarkers(load("biomarkers", []));
    setSupplements(load("supplements", []));
    setCheckedTestsState(load("tests", []));
  }, [user]);

  const currentStage: Stage | null = stageHistory.length > 0
    ? stageHistory[stageHistory.length - 1].stage
    : null;

  const saveLog = useCallback((log: DailyLog) => {
    setLogs(prev => {
      const updated = [...prev.filter(l => l.date !== log.date), log];
      save("logs", updated);
      return updated;
    });
  }, [prefix]);

  const saveStageAssessment = useCallback((a: StageAssessment) => {
    setStageHistory(prev => {
      const updated = [...prev, a];
      save("stages", updated);
      return updated;
    });
  }, [prefix]);

  const saveBiomarker = useCallback((b: BiomarkerResult) => {
    setBiomarkers(prev => {
      const updated = [...prev.filter(x => x.name !== b.name), b];
      save("biomarkers", updated);
      return updated;
    });
  }, [prefix]);

  const setCheckedTests = useCallback((tests: string[]) => {
    setCheckedTestsState(tests);
    save("tests", tests);
  }, [prefix]);

  const generateGPReport = useCallback((): GPReportData => {
    const last90 = logs.slice(-90);
    const recentSymptoms = Array.from(
      new Set(last90.flatMap(l => l.symptoms || []))
    ).slice(0, 10);
    return {
      generatedAt: new Date().toISOString(),
      stage: currentStage,
      periScores: last90.map(l => l.periScore),
      biomarkers,
      checkedTests,
      recentSymptoms,
      userName: user?.name || "Patient",
    };
  }, [logs, currentStage, biomarkers, checkedTests, user]);

  const clearAll = () => {
    if (!prefix) return;
    ["logs","stages","biomarkers","supplements","tests"].forEach(k =>
      localStorage.removeItem(`${prefix}_${k}`)
    );
    setLogs([]); setStageHistory([]); setBiomarkers([]);
    setSupplements([]); setCheckedTestsState([]);
  };

  return (
    <DBContext.Provider value={{
      logs, stageHistory, currentStage, biomarkers, supplements, checkedTests,
      saveLog, saveStageAssessment, saveBiomarker, setCheckedTests,
      generateGPReport, clearAll,
    }}>
      {children}
    </DBContext.Provider>
  );
}

export function useDB() {
  const ctx = useContext(DBContext);
  if (!ctx) throw new Error("useDB must be used within DBProvider");
  return ctx;
}
