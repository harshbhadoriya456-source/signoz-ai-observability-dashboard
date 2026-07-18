"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight, Activity, ShieldCheck, Clock, CheckCircle2, AlertTriangle,
  RefreshCw, Play, Upload, UserPlus, Database, AlertCircle, FileText,
  Terminal, Server, Check, Heart, ExternalLink, Zap, BarChart3, HelpCircle,
  Cpu, Sliders, Layers, ArrowUpRight, Search, Sparkles, AlertOctagon, Info
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import AnimatedBackground from "@/components/ui/AnimatedBackground";
import FloatingParticles from "@/components/ui/floating-particles";

// Types
interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  riskScore?: number;
  riskLevel?: string;
  status: string;
  timestamp: string;
  duration: string;
  stages: Record<string, { duration: number; status: string; data?: any }>;
}

interface LatencyData {
  name: string;
  latency: number;
}

interface Step {
  key: string;
  label: string;
  description: string;
  endpoint: string;
  icon: any;
  color: string;
  glow: string;
  scanColor: string;
}

// 1. COUNT-UP COMPONENT WITH SPRING PHYSICS
function CountUpNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setDisplayValue(end);
      return;
    }

    const duration = 1200; // ms
    const startTime = performance.now();

    const updateNumber = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // EaseOutQuad
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * (end - start) + start);

      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(updateNumber);
  }, [value]);

  return <span>{displayValue}{suffix}</span>;
}

// 2. MAGNETIC CARD WITH PARALLAX & TILT
function MagneticCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-100, 100], [10, -10]), { damping: 25, stiffness: 200 });
  const rotateY = useSpring(useTransform(x, [-100, 100], [-10, 10]), { damping: 25, stiffness: 200 });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left - width / 2;
    const mouseY = event.clientY - rect.top - height / 2;
    x.set(mouseX);
    y.set(mouseY);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`relative overflow-hidden transition-shadow duration-300 ${className}`}
    >
      {/* Light spotlight background */}
      <div className="absolute inset-0 bg-[radial-gradient(150px_circle_at_var(--x,0px)_var(--y,0px),rgba(6,182,212,0.1),transparent)] pointer-events-none" />
      <div className="relative z-10" style={{ transform: "translateZ(20px)" }}>
        {children}
      </div>
    </motion.div>
  );
}

// 3. TOAST COMPONENT
interface ToastMsg {
  id: string;
  type: "success" | "warning" | "error";
  message: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"landing" | "dashboard">("landing");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStepLoading, setSimStepLoading] = useState<string | null>(null);

  // Custom Logger Terminal State
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "⚡ CareFlow Tracing system boot success.",
    "🔬 Ready to context-propagate diagnostic logs."
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Simulation parameters
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [simName, setSimName] = useState("Eleanor Vance");
  const [simAge, setSimAge] = useState(62);
  const [simGender, setSimGender] = useState("Female");
  const [activePatient, setActivePatient] = useState<Partial<Patient> | null>(null);

  // Global counts/stats
  const [stats, setStats] = useState({
    totalScreened: 24,
    highRiskDetected: 7,
    avgLatency: 1.4,
    uptime: 99
  });

  // Recent Patient list
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: "PAT-8372",
      name: "Marcus Aurelius",
      age: 58,
      gender: "Male",
      riskScore: 0.82,
      riskLevel: "High",
      status: "Completed",
      duration: "4.1s",
      timestamp: "10 mins ago",
      stages: {}
    },
    {
      id: "PAT-2940",
      name: "Sarah Koenig",
      age: 39,
      gender: "Female",
      riskScore: 0.21,
      riskLevel: "Low",
      status: "Completed",
      duration: "3.5s",
      timestamp: "24 mins ago",
      stages: {}
    },
    {
      id: "PAT-9120",
      name: "Kenji Sato",
      age: 71,
      gender: "Male",
      riskScore: 0.54,
      riskLevel: "Medium",
      status: "Completed",
      duration: "3.9s",
      timestamp: "1 hour ago",
      stages: {}
    }
  ]);

  // Chart state
  const [latencyHistory, setLatencyHistory] = useState<LatencyData[]>([
    { name: "Upload", latency: 420 },
    { name: "Validate", latency: 610 },
    { name: "AI Analysis", latency: 1650 },
    { name: "Risk Class", latency: 250 },
    { name: "Doctor Rev", latency: 810 },
    { name: "Notify", latency: 490 }
  ]);

  // Toast array
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  // Pipeline configuration
  const steps: Step[] = [
    {
      key: "upload",
      label: "Patient Upload",
      description: "Secure intake & PDF/DICOM parsing",
      endpoint: "/upload",
      icon: Upload,
      color: "text-blue-400 border-blue-500/20",
      glow: "rgba(59, 130, 246, 0.4)",
      scanColor: "bg-blue-400"
    },
    {
      key: "validate",
      label: "Validation",
      description: "Data schema check & integrity verify",
      endpoint: "/validate",
      icon: ShieldCheck,
      color: "text-emerald-400 border-emerald-500/20",
      glow: "rgba(16, 185, 129, 0.4)",
      scanColor: "bg-emerald-400"
    },
    {
      key: "analysis",
      label: "AI Analysis",
      description: "Neural network anomaly detection",
      endpoint: "/analysis",
      icon: Activity,
      color: "text-purple-400 border-purple-500/20",
      glow: "rgba(139, 92, 246, 0.4)",
      scanColor: "bg-purple-400"
    },
    {
      key: "classification",
      label: "Risk Classification",
      description: "Categorize score severity matrices",
      endpoint: "/analysis",
      icon: Zap,
      color: "text-amber-400 border-amber-500/20",
      glow: "rgba(245, 158, 11, 0.4)",
      scanColor: "bg-amber-400"
    },
    {
      key: "doctor",
      label: "Doctor Review",
      description: "Surgical oncologist confirmation queue",
      endpoint: "/doctor",
      icon: Heart,
      color: "text-pink-400 border-pink-500/20",
      glow: "rgba(236, 72, 153, 0.4)",
      scanColor: "bg-pink-400"
    },
    {
      key: "notify",
      label: "Patient Notification",
      description: "Send encrypted SMS & portal notifications",
      endpoint: "/notify",
      icon: CheckCircle2,
      color: "text-cyan-400 border-cyan-500/20",
      glow: "rgba(6, 182, 212, 0.4)",
      scanColor: "bg-cyan-400"
    }
  ];

  // Mouse spotlight coordinates tracking for global card gradients
  const handleGlobalMouseMove = (e: React.MouseEvent) => {
    const cards = document.querySelectorAll(".interactive-spotlight");
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      (card as HTMLElement).style.setProperty("--x", `${x}px`);
      (card as HTMLElement).style.setProperty("--y", `${y}px`);
    });
  };

  const addToast = (type: "success" | "warning" | "error", message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Check Backend
  const checkBackend = async () => {
    try {
      const res = await fetch("http://localhost:8000/");
      if (res.ok) {
        setBackendStatus("online");
        logMessage("✓ OTel Context loaded. Connected to API server on http://localhost:8000");
        addToast("success", "Observability agent linked to FastAPI on Port 8000");
      } else {
        setBackendStatus("offline");
      }
    } catch (e) {
      setBackendStatus("offline");
      logMessage("⚠ Local API server offline. Auto-switched to client-side OTel simulation.");
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  const logMessage = (msg: string) => {
    setConsoleLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  // Scroll to bottom of terminal when logs update
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [consoleLogs]);

  const handleRandomize = () => {
    const names = [
      "Clara Oswald", "David Tennant", "Peter Parker", "Aria Montgomery",
      "Bruce Banner", "Selena Gomez", "Tony Stark", "Diana Prince", "Wanda Maximoff"
    ];
    const genders = ["Female", "Male", "Other"];

    setSimName(names[Math.floor(Math.random() * names.length)]);
    setSimAge(Math.floor(Math.random() * 60) + 20);
    setSimGender(genders[Math.floor(Math.random() * genders.length)]);
    addToast("success", "Synthetic clinical patient data generated");
  };

  // Pipeline Execution Logic
  const runPipeline = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setCurrentStep(0);
    logMessage(`⚡ Starting pipeline span: [trace_id: cf_${Math.floor(Math.random() * 1000000)}]`);
    logMessage(`👤 Patient Profile: ${simName} (${simAge}y/o ${simGender})`);

    const startTime = Date.now();
    let patientId = `PAT-${Math.floor(Math.random() * 9000 + 1000)}`;
    let currentPatientState: Partial<Patient> = {
      name: simName,
      age: simAge,
      gender: simGender,
      id: patientId,
      status: "Processing",
      stages: {}
    };
    setActivePatient(currentPatientState);

    const callEndpoint = async (url: string, params: string = "") => {
      if (backendStatus === "online") {
        try {
          const res = await fetch(`http://localhost:8000${url}${params}`);
          return await res.json();
        } catch (e) {
          logMessage(`✖ Connection interrupted on endpoint ${url}`);
        }
      }
      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      if (url === "/upload") {
        await sleep(650);
        return { status: "Success", patient_id: patientId, name: simName, age: simAge, gender: simGender };
      } else if (url === "/validate") {
        await sleep(550);
        return { status: "Success", validation: { schema_valid: true, integrity_check: true } };
      } else if (url === "/analysis") {
        await sleep(1800);
        const score = Math.random();
        return { status: "Success", risk_score: score, risk_level: score >= 0.7 ? "High" : score >= 0.4 ? "Medium" : "Low" };
      } else if (url === "/doctor") {
        await sleep(900);
        return { status: "Success", action_taken: "Reviewed" };
      } else if (url === "/notify") {
        await sleep(500);
        return { status: "Success", notification_sent: true };
      }
      return { status: "Success" };
    };

    try {
      // 1. Upload
      setSimStepLoading("upload");
      logMessage("🔍 tracer.start_span: 'Patient Upload Intake'");
      const uploadStart = Date.now();
      const uploadRes = await callEndpoint("/upload", `?name=${encodeURIComponent(simName)}&age=${simAge}&gender=${simGender}`);
      const uploadDuration = Date.now() - uploadStart;
      if (uploadRes?.patient_id) patientId = uploadRes.patient_id;

      currentPatientState = {
        ...currentPatientState,
        id: patientId,
        stages: {
          ...currentPatientState.stages,
          upload: { duration: uploadDuration, status: "completed", data: uploadRes }
        }
      };
      setActivePatient({ ...currentPatientState });
      logMessage(`✓ span('Patient Upload Intake') closed. duration=${uploadDuration}ms`);
      updateLatencyChart("Upload", uploadDuration);

      // 2. Validate
      setCurrentStep(1);
      setSimStepLoading("validate");
      logMessage("🔍 tracer.start_span: 'Data Validation Schema Check'");
      const valStart = Date.now();
      const valRes = await callEndpoint("/validate", `?patient_id=${patientId}`);
      const valDuration = Date.now() - valStart;

      currentPatientState = {
        ...currentPatientState,
        stages: {
          ...currentPatientState.stages,
          validate: { duration: valDuration, status: "completed", data: valRes }
        }
      };
      setActivePatient({ ...currentPatientState });
      logMessage(`✓ span('Data Validation Schema Check') closed. duration=${valDuration}ms`);
      updateLatencyChart("Validate", valDuration);

      // 3. AI Analysis
      setCurrentStep(2);
      setSimStepLoading("analysis");
      logMessage("🔍 tracer.start_span: 'AI Cancer Screening Inference Model'");
      const analysisStart = Date.now();
      const analysisRes = await callEndpoint("/analysis", `?patient_id=${patientId}`);
      const analysisDuration = Date.now() - analysisStart;
      const riskScore = analysisRes?.risk_score || 0.45;
      const riskLevel = analysisRes?.risk_level || "Medium";

      currentPatientState = {
        ...currentPatientState,
        riskScore,
        riskLevel,
        stages: {
          ...currentPatientState.stages,
          analysis: { duration: analysisDuration, status: "completed", data: analysisRes }
        }
      };
      setActivePatient({ ...currentPatientState });
      logMessage(`✓ span('AI Cancer Screening Inference Model') closed. score=${riskScore} classification=${riskLevel}`);
      updateLatencyChart("AI Analysis", analysisDuration);

      // Trigger custom notification alerts for high risk detection
      if (riskLevel === "High") {
        addToast("error", `🚨 High Risk Detected on ${simName}! Initiating critical notifications.`);
      }

      // 4. Classification
      setCurrentStep(3);
      setSimStepLoading("classification");
      logMessage("🔍 tracer.start_span: 'Risk Classification Grading'");
      const classStart = Date.now();
      await new Promise(r => setTimeout(r, 200));
      const classDuration = Date.now() - classStart;

      currentPatientState = {
        ...currentPatientState,
        stages: {
          ...currentPatientState.stages,
          classification: { duration: classDuration, status: "completed", data: { riskLevel } }
        }
      };
      setActivePatient({ ...currentPatientState });
      logMessage(`✓ span('Risk Classification Grading') closed. risk=${riskLevel}`);
      updateLatencyChart("Risk Class", classDuration);

      // 5. Doctor Review
      setCurrentStep(4);
      setSimStepLoading("doctor");
      logMessage("🔍 tracer.start_span: 'Physician Portal Verification'");
      const docStart = Date.now();
      const docRes = await callEndpoint("/doctor", `?patient_id=${patientId}&risk_level=${riskLevel}`);
      const docDuration = Date.now() - docStart;

      currentPatientState = {
        ...currentPatientState,
        stages: {
          ...currentPatientState.stages,
          doctor: { duration: docDuration, status: "completed", data: docRes }
        }
      };
      setActivePatient({ ...currentPatientState });
      logMessage(`✓ span('Physician Portal Verification') closed. status=APPROVED`);
      updateLatencyChart("Doctor Rev", docDuration);

      // 6. Notification
      setCurrentStep(5);
      setSimStepLoading("notify");
      logMessage("🔍 tracer.start_span: 'Secure Delivery Notification Gateway'");
      const notifyStart = Date.now();
      const notifyRes = await callEndpoint("/notify", `?patient_id=${patientId}`);
      const notifyDuration = Date.now() - notifyStart;

      const finalDuration = ((Date.now() - startTime) / 1000).toFixed(1) + "s";
      const finalPatient: Patient = {
        ...(currentPatientState as Patient),
        status: "Completed",
        duration: finalDuration,
        timestamp: "Just now"
      };

      setActivePatient(finalPatient);
      setPatients((prev) => [finalPatient, ...prev]);

      setStats((prev) => ({
        totalScreened: prev.totalScreened + 1,
        highRiskDetected: riskLevel === "High" ? prev.highRiskDetected + 1 : prev.highRiskDetected,
        avgLatency: parseFloat(((prev.avgLatency * prev.totalScreened + parseFloat(finalDuration)) / (prev.totalScreened + 1)).toFixed(2)),
        uptime: prev.uptime
      }));

      logMessage(`🚀 Trace Pipeline Complete. Total Duration: ${finalDuration}. Status exported to SigNoz.`);
      addToast("success", `Intake Complete for ${simName}. Telemetry trace successfully emitted.`);
      updateLatencyChart("Notify", notifyDuration);

    } catch (err) {
      logMessage(`✖ Telemetry flow exception: ${err}`);
      addToast("error", "Exception caught during telemetry execution");
    } finally {
      setIsSimulating(false);
      setCurrentStep(-1);
      setSimStepLoading(null);
    }
  };

  const updateLatencyChart = (name: string, latency: number) => {
    setLatencyHistory((prev) =>
      prev.map((item) => item.name === name ? { ...item, latency } : item)
    );
  };

  return (
    <main
      onMouseMove={handleGlobalMouseMove}
      className="min-h-screen bg-[#030303] text-white overflow-x-hidden relative font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200"
    >

      {/* Background Gradients, Mesh and Auroras */}
      <AnimatedBackground />
      <FloatingParticles />
      <div className="absolute top-0 left-0 w-full h-[600px] bg-[radial-gradient(ellipse_at_top,#09172f_0%,transparent_60%)] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-0" />

      {/* Interactive Toast Notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
              className={`p-4 rounded-xl backdrop-blur-xl border flex items-start gap-3 shadow-2xl ${t.type === "success"
                  ? "bg-emerald-950/80 border-emerald-500/20 text-emerald-300 shadow-emerald-900/10"
                  : t.type === "warning"
                    ? "bg-amber-950/80 border-amber-500/20 text-amber-300 shadow-amber-900/10"
                    : "bg-rose-950/80 border-rose-500/20 text-rose-300 shadow-rose-900/10 animate-shake"
                }`}
            >
              <div className="mt-0.5">
                {t.type === "success" && <CheckCircle2 size={16} className="text-emerald-400" />}
                {t.type === "warning" && <AlertTriangle size={16} className="text-amber-400" />}
                {t.type === "error" && <AlertCircle size={16} className="text-rose-400" />}
              </div>
              <div className="flex-1 text-xs font-medium leading-relaxed">{t.message}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header / Navbar */}
      <header className="relative z-30 border-b border-white/[0.04] bg-black/40 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-xl blur-md opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse" />
              <div className="relative p-2.5 rounded-xl bg-black border border-white/10">
                <Cpu className="h-5 w-5 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent flex items-center gap-1.5">
                CareFlow <span className="font-cursive text-cyan-400 font-normal lowercase select-none text-xl">AI</span>
              </span>
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-ping" />
                <p className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">OTEL CONTEXT AGENT</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden md:flex items-center gap-2.5 bg-white/[0.02] border border-white/[0.05] px-3.5 py-1.5 rounded-full text-xs font-mono relative overflow-hidden group">
              <span className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className={`h-1.5 w-1.5 rounded-full ${backendStatus === "online" ? "bg-green-400 animate-ping" : "bg-cyan-500 animate-pulse"}`} />
              <span className="text-gray-400">
                {backendStatus === "online" ? "OTLP Endpoint Ready (8000)" : "Simulation Mode"}
              </span>
              <button
                onClick={checkBackend}
                className="hover:text-cyan-400 transition-colors ml-1 p-0.5 text-gray-500"
                title="Refresh Connection"
              >
                <RefreshCw size={11} className={backendStatus === "checking" ? "animate-spin" : ""} />
              </button>
            </div>

            <nav className="flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.06] p-1 rounded-full">
              <button
                onClick={() => setActiveTab("landing")}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === "landing" ? "bg-white/10 text-white shadow-inner" : "text-gray-400 hover:text-white"}`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${activeTab === "dashboard" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "text-gray-400 hover:text-white"}`}
              >
                Sandbox <ArrowUpRight size={12} />
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">

        {/* LANDING TAB */}
        <AnimatePresence mode="wait">
          {activeTab === "landing" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-28 py-6"
            >
              {/* HERO SECTION */}
              <section className="text-center max-w-4xl mx-auto flex flex-col items-center gap-8 py-10">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-4 py-1.5 text-xs text-gray-300 font-mono tracking-wide"
                >
                  <Sparkles size={13} className="text-cyan-400 animate-spin" /> Next-Generation Observability Sandbox
                </motion.div>

                <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-gray-500">
                  Observe Everything. <br />
                  <span className="font-cursive text-cyan-500 font-normal tracking-wide capitalize text-5xl md:text-7xl block mt-4 select-none">
                    Trace Diagnostics
                  </span>
                </h1>


                <p className="text-gray-400 text-lg md:text-xl max-w-2xl font-light leading-relaxed">
                  CareFlow AI showcases structured context propagation and latency auditing. Model the client-to-backend journey through discrete trace nodes.
                </p>

                <div className="flex gap-4 items-center">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveTab("dashboard")}
                    className="rounded-full bg-white text-black hover:bg-gray-100 px-8 py-4 text-sm font-semibold shadow-lg shadow-white/5 transition-all flex items-center gap-2"
                  >
                    Open Live Sandbox <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </motion.button>

                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href="https://opentelemetry.io/"
                    target="_blank"
                    className="rounded-full border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] px-6 py-4 text-sm font-medium transition-all text-gray-300 flex items-center gap-1.5"
                  >
                    OTel Spec <ExternalLink size={13} />
                  </motion.a>
                </div>
              </section>

              {/* INTEGRATED PIPELINE PATHWAYS */}
              <section className="flex flex-col gap-8 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/[0.05] rounded-3xl p-8 backdrop-blur-xl">
                <div className="flex justify-between items-end border-b border-white/[0.05] pb-6">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Structured Pipeline Flow</h2>
                    <p className="text-gray-400 text-xs mt-1">Each node operates as a parent or child span inside the overall execution trace</p>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono">6 INTERACTIVE STAGES</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                  {steps.map((step, idx) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        whileHover={{ y: -4, borderColor: "rgba(6, 182, 212, 0.3)" }}
                        key={step.key}
                        className="rounded-2xl border border-white/[0.03] bg-white/[0.01] p-5 flex flex-col justify-between gap-4 group transition-all duration-300 relative overflow-hidden"
                      >
                        <div className="absolute top-3 right-3 text-[10px] font-mono text-gray-700">0{idx + 1}</div>
                        <div className={`p-2.5 w-fit rounded-xl bg-white/[0.03] ${step.color} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className="h-5 w-5 animate-pulse" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-gray-200">{step.label}</h4>
                          <p className="text-[10px] text-gray-500 mt-1 leading-normal">{step.description}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>

              {/* WHY WE TRACE SECTION */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { icon: Layers, color: "text-cyan-400 bg-cyan-500/5", title: "DAG Visualization", desc: "Map asynchronous diagnostic flows. Context propagation ensures spans sync across frontend simulator states and FastAPI backend handlers." },
                  { icon: BarChart3, color: "text-purple-400 bg-purple-500/5", title: "Performance Auditing", desc: "Instantly expose sluggish downstream steps. Easily diagnose high-latency stages using the interactive Recharts distribution graphs." },
                  { icon: Sliders, color: "text-emerald-400 bg-emerald-500/5", title: "Standard Contexts", desc: "Follows exact OTLP v1.0 standard models. Fully compatible with industrial backend APM collectors like SigNoz, Datadog, or Jaeger." }
                ].map((card, idx) => (
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    key={idx}
                    className="rounded-2xl border border-white/[0.05] bg-white/[0.02] p-7 flex flex-col gap-4"
                  >
                    <div className={`p-2.5 rounded-xl ${card.color} w-fit`}>
                      <card.icon size={20} />
                    </div>
                    <h3 className="text-base font-semibold text-white">{card.title}</h3>
                    <p className="text-gray-400 text-xs leading-relaxed">{card.desc}</p>
                  </motion.div>
                ))}
              </section>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DASHBOARD WORKSPACE */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-8"
            >

              {/* KEY KPIS (1. Animated Stat Cards) */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Diagnostic Requests", value: stats.totalScreened, color: "text-white", icon: Database, bg: "bg-white/5", glowClass: "hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]" },
                  { label: "Detected Alerts / High Risk", value: stats.highRiskDetected, color: "text-rose-400", icon: AlertTriangle, bg: "bg-rose-500/5 text-rose-400 border-rose-500/10", glowClass: "hover:shadow-[0_0_25px_rgba(244,63,94,0.1)]" },
                  { label: "Average Execution Time", value: stats.avgLatency, color: "text-purple-400", icon: Clock, bg: "bg-purple-500/5 text-purple-400 border-purple-500/10", suffix: "s", glowClass: "hover:shadow-[0_0_25px_rgba(168,85,247,0.1)]" },
                  { label: "Telemetry Exporters", value: stats.uptime, color: "text-cyan-400", icon: Server, bg: "bg-cyan-500/5 text-cyan-400 border-cyan-500/10", suffix: "%", glowClass: "hover:shadow-[0_0_25px_rgba(6,182,212,0.1)]" }
                ].map((item, idx) => (
                  <MagneticCard
                    key={idx}
                    className={`rounded-2xl border border-white/[0.05] bg-white/[0.02] p-5 flex items-center justify-between hover:bg-white/[0.04] transition-all interactive-spotlight ${item.glowClass}`}
                  >
                    <div>
                      <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider">{item.label}</p>
                      <h3 className={`text-3xl font-extrabold mt-1.5 tracking-tight ${item.color}`}>
                        <CountUpNumber value={item.value} suffix={item.suffix} />
                      </h3>
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`p-2.5 rounded-xl ${item.bg}`}
                    >
                      <item.icon size={18} className="animate-pulse" />
                    </motion.div>
                  </MagneticCard>
                ))}
              </section>

              {/* WORKFLOW SIMULATOR AND TELEMETRY LIVE FEED */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* SIMULATOR INTERACTION PANEL */}
                <div className="lg:col-span-7 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 backdrop-blur-xl flex flex-col gap-6">
                  <div className="flex justify-between items-start border-b border-white/[0.04] pb-4">
                    <div>
                      <h3 className="text-base font-semibold text-gray-200">Patient Diagnostic Console</h3>
                      <p className="text-gray-500 text-[11px]">Configure diagnostic criteria and execute traces sequentially</p>
                    </div>
                    <span className="text-[10px] text-cyan-400/80 font-mono px-2.5 py-0.5 bg-cyan-500/5 border border-cyan-500/15 rounded-full animate-pulse">
                      Ready Node
                    </span>
                  </div>

                  {/* Input controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono block mb-1.5">Subject Name</label>
                      <input
                        type="text"
                        value={simName}
                        onChange={(e) => setSimName(e.target.value)}
                        disabled={isSimulating}
                        className="w-full rounded-xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 focus:bg-white/[0.05] transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono block mb-1.5">Age (Years)</label>
                      <input
                        type="number"
                        value={simAge}
                        onChange={(e) => setSimAge(parseInt(e.target.value) || 0)}
                        disabled={isSimulating}
                        className="w-full rounded-xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 focus:bg-white/[0.05] transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono block mb-1.5">Gender Node</label>
                      <select
                        value={simGender}
                        onChange={(e) => setSimGender(e.target.value)}
                        disabled={isSimulating}
                        className="w-full rounded-xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 focus:bg-white/[0.05] transition-all"
                      >
                        <option className="bg-[#111]" value="Female">Female</option>
                        <option className="bg-[#111]" value="Male">Male</option>
                        <option className="bg-[#111]" value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={runPipeline}
                      disabled={isSimulating}
                      className="flex-1 rounded-xl bg-white text-black hover:bg-gray-200 disabled:opacity-50 font-semibold py-3.5 px-4 transition-all text-xs flex items-center justify-center gap-2 relative overflow-hidden group shadow-lg"
                    >
                      {isSimulating ? (
                        <>
                          <RefreshCw className="animate-spin" size={13} /> Mapping trace spans...
                        </>
                      ) : (
                        <>
                          <Play size={13} className="fill-black group-hover:scale-110 transition-transform" /> Run Diagnostics Pipeline
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.01, backgroundColor: "rgba(255,255,255,0.05)" }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleRandomize}
                      disabled={isSimulating}
                      className="rounded-xl border border-white/[0.08] hover:bg-white/5 transition-all text-[11px] font-mono px-4 flex items-center justify-center gap-1.5 text-gray-400"
                    >
                      <UserPlus size={13} /> Generate Mock
                    </motion.button>
                  </div>

                  {/* 3. PIPELINE VISUALIZATION WITH ANIMATED CONNECTORS */}
                  <div className="mt-2">
                    <h4 className="text-[11px] uppercase tracking-widest text-gray-500 font-mono mb-4">Pipeline Execution Visualizer</h4>

                    <div className="flex flex-col gap-4 relative">
                      {steps.map((step, idx) => {
                        const Icon = step.icon;
                        const isActive = idx === currentStep;
                        const isDone = currentStep === -1 ? false : idx < currentStep;

                        return (
                          <div
                            key={step.key}
                            className="relative flex items-stretch gap-4"
                          >
                            {/* Animated line connector between steps */}
                            {idx < steps.length - 1 && (
                              <div className="absolute left-6 top-10 bottom-[-16px] w-[2px] bg-white/[0.04]">
                                {isDone && (
                                  <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: "100%" }}
                                    transition={{ duration: 0.6 }}
                                    className="w-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                                  />
                                )}
                              </div>
                            )}

                            {/* Node Icon */}
                            <div className="relative flex flex-col items-center">
                              <motion.div
                                animate={isActive ? { scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] } : {}}
                                transition={{ repeat: Infinity, duration: 1.8 }}
                                className={`z-10 p-3 rounded-full border transition-all duration-300 relative ${isActive
                                    ? `bg-black border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]`
                                    : isDone
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                      : "bg-white/[0.02] border-white/[0.06] text-gray-600"
                                  }`}
                              >
                                {isActive && (
                                  <span className="absolute inset-0 rounded-full border border-cyan-400 animate-ping opacity-75" />
                                )}
                                <Icon size={16} />
                              </motion.div>
                            </div>

                            {/* Body Description */}
                            <div
                              className={`flex-1 p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden ${isActive
                                  ? "bg-cyan-500/[0.03] border-cyan-500/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                                  : isDone
                                    ? "bg-emerald-500/[0.01] border-emerald-500/10"
                                    : "bg-white/[0.01] border-white/[0.03] opacity-60"
                                }`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold text-gray-200">{step.label}</span>
                                {isActive && (
                                  <span className="flex items-center gap-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                                    <span className="text-[9px] text-cyan-400 font-mono">active_span</span>
                                  </span>
                                )}
                                {isDone && (
                                  <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
                                    <CheckCircle2 size={11} className="text-emerald-400" /> Complete
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-gray-500 mt-0.5">{step.description}</p>

                              {/* Active loader bar */}
                              {isActive && simStepLoading === step.key && (
                                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-cyan-950">
                                  {/* 4. AI Analysis holographic scanning pulse */}
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: "100%" }}
                                    transition={{ duration: 1.4, repeat: Infinity }}
                                    className="h-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                                  />
                                </div>
                              )}

                              {activePatient?.stages?.[step.key] && (
                                <span className="absolute right-3.5 top-3.5 text-[9px] font-mono text-gray-400 bg-white/[0.03] px-2 py-0.5 rounded border border-white/[0.04]">
                                  {activePatient.stages[step.key].duration}ms
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 5. TELEMETRY TERMINAL TYPEWRITER EFFECT */}
                <div className="lg:col-span-5 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 backdrop-blur-xl flex flex-col gap-4 h-[730px]">
                  <div className="flex justify-between items-center border-b border-white/[0.04] pb-4">
                    <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                      <Terminal className="text-purple-400 animate-pulse" size={15} /> Telemetry Logger
                    </h3>
                    <button
                      onClick={() => setConsoleLogs(["[Terminal context re-initialized]"])}
                      className="text-[10px] text-gray-500 hover:text-white font-mono px-2 py-0.5 border border-white/[0.08] rounded transition-all"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Simulated terminal typewriter logs */}
                  <div className="flex-1 bg-black/40 rounded-xl p-4 font-mono text-[10px] leading-relaxed text-gray-400 overflow-y-auto border border-white/[0.04] flex flex-col gap-1.5">
                    {consoleLogs.map((log, index) => (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        key={index}
                        className={
                          log.includes("✖") ? "text-rose-400" :
                            log.includes("⚠") ? "text-amber-400" :
                              log.includes("🔍") ? "text-purple-400" :
                                log.includes("✓") ? "text-emerald-400" :
                                  "text-cyan-400"
                        }
                      >
                        {log}
                      </motion.div>
                    ))}
                    <div ref={terminalEndRef} />
                  </div>

                  {/* Active JSON Payload */}
                  <div className="border border-white/[0.04] bg-white/[0.01] rounded-xl p-4 flex flex-col gap-2">
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Active Span JSON</span>
                    <div className="text-[9px] font-mono text-gray-400 bg-black/20 p-3 rounded border border-white/[0.03] max-h-[140px] overflow-y-auto">
                      {activePatient && activePatient.status === "Processing" ? (
                        <pre>{JSON.stringify({
                          trace_id: `cf_${activePatient.id}`,
                          parent_service: "careflow-gateway",
                          attributes: {
                            "patient.id": activePatient.id,
                            "patient.age": activePatient.age,
                            "patient.gender": activePatient.gender,
                            "otel.library": "opentelemetry-python-fastapi"
                          },
                          span_events: [
                            { event: "intake_registered", ts: Date.now() }
                          ]
                        }, null, 2)}</pre>
                      ) : activePatient && activePatient.status === "Completed" ? (
                        <pre>{JSON.stringify({
                          trace_id: `cf_${activePatient.id}`,
                          status: "OK",
                          duration: activePatient.duration,
                          metrics: {
                            "ai.risk_score": activePatient.riskScore,
                            "ai.risk_level": activePatient.riskLevel
                          },
                          exporter: "OTLP-gRPC-BatchProcessor"
                        }, null, 2)}</pre>
                      ) : (
                        <span className="italic text-gray-600">Waiting for trace diagnostics to trigger...</span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* 6. CHARTS AND SERVICE INDICTATORS */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Latency Area Chart */}
                <div className="lg:col-span-7 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 backdrop-blur-xl">
                  <div className="mb-6 flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-semibold text-gray-200">Span Latency Chart</h3>
                      <p className="text-gray-500 text-[11px] mt-0.5">Execution times for endpoints recorded in this workspace session</p>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">VALUES IN MS</span>
                  </div>

                  <div className="h-[230px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={latencyHistory}
                        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                        <XAxis dataKey="name" stroke="#52525b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#52525b" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#09090b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px" }}
                          labelStyle={{ fontWeight: "bold", color: "#22d3ee", fontSize: "11px" }}
                          itemStyle={{ fontSize: "11px" }}
                        />
                        <Area type="monotone" dataKey="latency" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#latencyGlow)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Exporter nodes */}
                <div className="lg:col-span-5 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 backdrop-blur-xl flex flex-col justify-between gap-6">
                  <div>
                    <h3 className="text-base font-semibold text-gray-200">OTel Exporters</h3>
                    <p className="text-gray-500 text-[11px] mt-0.5">Connection profiles mapped within the sandbox environment</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { name: "Intake API", detail: "Endpoints: /upload, /validate", status: "Active", statColor: "text-emerald-400 bg-emerald-500/5 border-emerald-500/10" },
                      { name: "AI Classifier", detail: "Endpoints: /analysis", status: "Active", statColor: "text-emerald-400 bg-emerald-500/5 border-emerald-500/10" },
                      { name: "Physician Review", detail: "Endpoints: /doctor", status: "Idle", statColor: "text-amber-400 bg-amber-500/5 border-amber-500/10" },
                      { name: "OTLP gRPC Collector", detail: "Endpoint: localhost:4317", status: backendStatus === "online" ? "Connected" : "Simulated", statColor: backendStatus === "online" ? "text-cyan-400 bg-cyan-500/5 border-cyan-500/10" : "text-amber-400 bg-amber-500/5 border-amber-500/10" }
                    ].map((node, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-white/[0.03] bg-white/[0.01] hover:border-white/10 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-medium text-gray-300">{node.name}</span>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${node.statColor}`}>{node.status}</span>
                        </div>
                        <p className="text-[9px] text-gray-600 mt-2 font-mono">{node.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="text-[10px] text-gray-500 font-mono leading-normal pt-2 border-t border-white/[0.04]">
                    Every microservice call generates structured spans which are automatically bundled by the batch span processor.
                  </div>
                </div>
              </section>

              {/* 7. TABLES & SPAN STREAM */}
              <section className="rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 backdrop-blur-xl">
                <div className="mb-6 flex justify-between items-center border-b border-white/[0.04] pb-4">
                  <div>
                    <h3 className="text-base font-semibold text-gray-200">Patient Logs & Spans</h3>
                    <p className="text-gray-500 text-[11px] mt-0.5">Historical session logs exported to tracer registry</p>
                  </div>
                  <span className="text-[10px] text-gray-400 bg-white/5 border border-white/10 font-mono px-3 py-1 rounded-full animate-pulse">
                    Export Stream
                  </span>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left text-xs text-gray-300">
                    <thead className="text-[10px] text-gray-500 uppercase tracking-widest border-b border-white/[0.04] font-mono">
                      <tr>
                        <th className="py-3.5 px-4 font-normal">Patient ID</th>
                        <th className="py-3.5 px-4 font-normal">Subject</th>
                        <th className="py-3.5 px-4 font-normal">Demographics</th>
                        <th className="py-3.5 px-4 font-normal">Risk Class</th>
                        <th className="py-3.5 px-4 font-normal">Execution Time</th>
                        <th className="py-3.5 px-4 font-normal">Logged At</th>
                        <th className="py-3.5 px-4 font-normal">Span Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map((pat, idx) => (
                        <motion.tr
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          key={idx}
                          className="border-b border-white/[0.03] hover:bg-white/[0.01] transition-colors"
                        >
                          <td className="py-4 px-4 font-mono text-cyan-400 font-semibold">{pat.id}</td>
                          <td className="py-4 px-4 text-gray-100 font-medium">{pat.name}</td>
                          <td className="py-4 px-4 text-gray-400">{pat.age}y/o {pat.gender}</td>
                          <td className="py-4 px-4">
                            <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold tracking-wide uppercase ${pat.riskLevel === "High" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                                pat.riskLevel === "Medium" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                                  "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              }`}>
                              {pat.riskLevel || "Low"}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-mono text-gray-400">{pat.duration}</td>
                          <td className="py-4 px-4 text-gray-500">{pat.timestamp}</td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center gap-1 text-[9px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded font-mono">
                              <Check size={9} /> EXPORTED
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.04] bg-black/40 relative z-30 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400 animate-spin" />
            <span className="text-xs text-gray-400 font-semibold">CareFlow AI Observability System</span>
          </div>

          <div className="flex flex-wrap gap-6 justify-center text-[10px] text-gray-600 font-mono">
            <span>Powered by OpenTelemetry & Next.js</span>
            <span>•</span>
            <a href="http://localhost:3000" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
              Local WebApp <ExternalLink size={9} />
            </a>
            <span>•</span>
            <a href="http://localhost:8000" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
              FastAPI Docs <ExternalLink size={9} />
            </a>
          </div>

          <div className="text-[10px] text-gray-600">
            &copy; {new Date().getFullYear()} CareFlow AI. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}