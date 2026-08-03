/**
 * Terms & Conditions Flagging – scans T&Cs and flags risky clauses.
 * Does not require the ApexBank backend (port 5000). Uses Agentic Shield (VITE_AGENTIC_SHIELD_URL, default port 8001) for scan/analyze when running.
 */
import React, { useState, useEffect } from "react";
import {
  Shield,
  Eye,
  Lock,
  DocumentIcon,
  ScanIcon,
  AlertTriangle,
  RobotIcon,
  SendIcon,
  SparklesIcon,
} from "./Icons";

const AGENTIC_SHIELD_URL =
  (import.meta as unknown as { env?: { VITE_AGENTIC_SHIELD_URL?: string } })
    .env?.VITE_AGENTIC_SHIELD_URL || "http://localhost:8001";

interface RedFlag {
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  gdprArticle: string | null;
}

const Button = ({
  children,
  variant = "primary",
  className = "",
  onClick,
  icon: Icon,
  disabled,
}: {
  children?: React.ReactNode;
  variant?: "primary" | "outline";
  className?: string;
  onClick?: () => void;
  icon?: React.FC<{ className?: string }>;
  disabled?: boolean;
}) => {
  const baseStyles =
    "px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2";
  const variants = {
    primary:
      "bg-[#c5a059] hover:bg-[#b38e4a] text-[#0a192f] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed",
    outline:
      "border border-[#c5a059]/30 text-white hover:bg-[#c5a059]/10 disabled:opacity-50",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
      {Icon && <Icon className="w-4 h-4" />}
    </button>
  );
};

export default function TermsConditionsFlaggingView({
  onBackHome,
  onLogout,
  displayName,
}: {
  onBackHome: () => void;
  onLogout: () => void;
  displayName: string | null;
}) {
  const [tosText, setTosText] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [redFlags, setRedFlags] = useState<RedFlag[]>([]);
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [activeAgent, setActiveAgent] = useState<
    "scanner" | "negotiator" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"paste" | "upload" | "loan">(
    "paste"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [selectedLoanType, setSelectedLoanType] = useState("");
  const [loanContractText, setLoanContractText] = useState("");
  const [availableLoans, setAvailableLoans] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${AGENTIC_SHIELD_URL}/loans`)
      .then((res) => res.json())
      .then((data: { loan_type: string }[]) => {
        setAvailableLoans(data.map((d) => d.loan_type));
      })
      .catch(() => {
        setAvailableLoans([
          "home_loan",
          "car_loan",
          "personal_loan",
          "education_loan",
        ]);
      });
  }, []);

  const handleScan = async () => {
    if (inputMode === "paste" && !tosText.trim()) return;
    if (inputMode === "upload" && !selectedFile) return;
    if (inputMode === "loan" && !selectedLoanType) return;

    setIsScanning(true);
    setActiveAgent("scanner");
    setScanComplete(false);
    setRedFlags([]);
    setGeneratedEmail("");
    setLoanContractText("");
    setError(null);

    try {
      let response: Response;

      if (inputMode === "loan") {
        response = await fetch(
          `${AGENTIC_SHIELD_URL}/analyze-loan/${encodeURIComponent(selectedLoanType)}`,
          { method: "POST" }
        );
      } else if (inputMode === "upload" && selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        response = await fetch(`${AGENTIC_SHIELD_URL}/analyze-file`, {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch(`${AGENTIC_SHIELD_URL}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ document: tosText }),
        });
      }

      setActiveAgent("negotiator");

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        let errorMsg = `Server error (HTTP ${response.status})`;
        if (errData) {
          if (typeof errData.detail === "string") {
            errorMsg = errData.detail;
          } else if (Array.isArray(errData.detail)) {
            errorMsg = errData.detail
              .map((e: { msg?: string }) => e.msg || String(e))
              .join("; ");
          }
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();

      setRedFlags(data.flags || []);
      setGeneratedEmail(data.email || "");
      if (data.contractText) setLoanContractText(data.contractText);
      setScanComplete(true);
    } catch (err: unknown) {
      setError(
        typeof (err as Error)?.message === "string"
          ? (err as Error).message
          : "Failed to connect to the analysis server. Is the backend running?"
      );
    } finally {
      setIsScanning(false);
      setActiveAgent(null);
    }
  };

  const handleSendViaGmail = () => {
    const to = recipientEmail.trim() || "dpo@company.com";
    const subject = "Formal Objection to GDPR Non-Compliance";
    const body = generatedEmail
      .replace(/^Subject:\s*.+\n?/m, "")
      .trim();

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank");
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (
      file &&
      (file.name.endsWith(".txt") ||
        file.name.endsWith(".pdf") ||
        file.name.endsWith(".docx"))
    ) {
      setSelectedFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(e.target.files?.[0] || null);
  };

  const canScan =
    inputMode === "paste"
      ? tosText.trim().length > 0
      : inputMode === "upload"
        ? selectedFile !== null
        : selectedLoanType !== "";

  const severityColors: Record<
    string,
    { bg: string; border: string; text: string; label: string }
  > = {
    high: {
      bg: "bg-red-500/10",
      border: "border-red-500/30",
      text: "text-red-500",
      label: "HIGH",
    },
    medium: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      text: "text-amber-500",
      label: "MEDIUM",
    },
    low: {
      bg: "bg-blue-500/10",
      border: "border-blue-500/30",
      text: "text-blue-500",
      label: "LOW",
    },
  };

  return (
    <div className="min-h-screen bg-[#0a192f]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a192f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={onBackHome}
            >
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Shield className="w-6 h-6 text-[#c5a059]" />
              </div>
              <span className="text-2xl font-bold text-white">
                Apex<span className="text-[#c5a059]">Bank</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              {displayName && (
                <span className="text-sm text-gray-400 hidden sm:inline">
                  {displayName}
                </span>
              )}
              <button
                onClick={onBackHome}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Back to ApexBank
              </button>
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-lg border border-white/20 text-gray-400 hover:text-white hover:border-white/40 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-[#c5a059]/5 rounded-full blur-[150px] -mr-48" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[120px] -ml-24" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c5a059]/30 bg-[#c5a059]/10 text-sm mb-8 text-[#c5a059]">
              <SparklesIcon className="w-4 h-4" />
              <span>AI-Powered Legal Protection</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Agentic <span className="text-[#c5a059]">Contract Shield</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Our Multi-Agent AI system scans Terms of Service for hidden
              dangers and automatically drafts GDPR-compliant opt-out requests
              to protect your rights.
            </p>
          </div>

          {/* Agent Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-16 max-w-4xl mx-auto">
            <div
              className={`relative p-8 rounded-3xl border transition-all duration-500 ${
                activeAgent === "scanner"
                  ? "bg-[#c5a059]/20 border-[#c5a059] shadow-lg shadow-[#c5a059]/20"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <div
                className={`absolute -top-3 -right-3 w-6 h-6 rounded-full ${
                  activeAgent === "scanner" ? "bg-[#c5a059] animate-pulse" : "bg-white/10"
                }`}
              />
              <div className="flex items-center gap-4 mb-4">
                <div
                  className={`p-3 rounded-2xl ${
                    activeAgent === "scanner" ? "bg-[#c5a059]" : "bg-white/10"
                  }`}
                >
                  <ScanIcon
                    className={`w-8 h-8 ${
                      activeAgent === "scanner"
                        ? "text-[#0a192f]"
                        : "text-[#c5a059]"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Scanner Agent</h3>
                  <p className="text-gray-400 text-sm">Red Flag Detection</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Analyzes Terms of Service to identify clauses that violate your
                privacy rights and GDPR protections.
              </p>
            </div>

            <div
              className={`relative p-8 rounded-3xl border transition-all duration-500 ${
                activeAgent === "negotiator"
                  ? "bg-[#c5a059]/20 border-[#c5a059] shadow-lg shadow-[#c5a059]/20"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <div
                className={`absolute -top-3 -right-3 w-6 h-6 rounded-full ${
                  activeAgent === "negotiator"
                    ? "bg-[#c5a059] animate-pulse"
                    : "bg-white/10"
                }`}
              />
              <div className="flex items-center gap-4 mb-4">
                <div
                  className={`p-3 rounded-2xl ${
                    activeAgent === "negotiator"
                      ? "bg-[#c5a059]"
                      : "bg-white/10"
                  }`}
                >
                  <RobotIcon
                    className={`w-8 h-8 ${
                      activeAgent === "negotiator"
                        ? "text-[#0a192f]"
                        : "text-[#c5a059]"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Negotiator Agent
                  </h3>
                  <p className="text-gray-400 text-sm">Legal Email Drafter</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Auto-drafts formal GDPR opt-out requests to the company&apos;s
                legal department or DPO on your behalf.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Scanner Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-12">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-[#c5a059]/20 p-3 rounded-2xl">
                <DocumentIcon className="w-8 h-8 text-[#c5a059]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Analyze Document
                </h2>
                <p className="text-gray-400">
                  Paste text, upload a file, or select a loan type to scan for
                  GDPR violations
                </p>
              </div>
            </div>

            {/* Input Mode Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setInputMode("paste")}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === "paste"
                    ? "bg-[#c5a059] text-[#0a192f]"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Paste Text
                </span>
              </button>
              <button
                onClick={() => setInputMode("upload")}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === "upload"
                    ? "bg-[#c5a059] text-[#0a192f]"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  Upload File
                </span>
              </button>
              <button
                onClick={() => setInputMode("loan")}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === "loan"
                    ? "bg-[#c5a059] text-[#0a192f]"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  Select Loan Type
                </span>
              </button>
            </div>

            {/* Paste Text Mode */}
            {inputMode === "paste" && (
              <textarea
                value={tosText}
                onChange={(e) => setTosText(e.target.value)}
                placeholder="Paste the Terms of Service document here..."
                className="w-full h-64 bg-[#0a192f] border border-white/10 rounded-2xl p-6 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 resize-none font-mono text-sm"
              />
            )}

            {/* Upload File Mode */}
            {inputMode === "upload" && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleFileDrop}
                className={`w-full h-64 bg-[#0a192f] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isDragging
                    ? "border-[#c5a059] bg-[#c5a059]/5"
                    : selectedFile
                      ? "border-[#c5a059]/50"
                      : "border-white/10 hover:border-white/30"
                }`}
                onClick={() =>
                  document.getElementById("tcf-file-input")?.click()
                }
              >
                <input
                  id="tcf-file-input"
                  type="file"
                  accept=".txt,.pdf,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="text-center">
                    <div className="bg-[#c5a059]/20 p-4 rounded-2xl inline-block mb-4">
                      <DocumentIcon className="w-10 h-10 text-[#c5a059]" />
                    </div>
                    <p className="text-white font-semibold text-lg">
                      {selectedFile.name}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
                    >
                      ✕ Remove file
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <svg
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDragging ? "text-[#c5a059]" : "text-gray-500"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                      />
                    </svg>
                    <p className="text-gray-300 font-medium">
                      Drag and drop your file here
                    </p>
                    <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                    <p className="text-gray-600 text-xs mt-3">
                      Supports .txt, .pdf, .docx
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Loan Type Mode */}
            {inputMode === "loan" && (
              <div className="w-full h-64 bg-[#0a192f] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center">
                <div className="bg-[#c5a059]/20 p-4 rounded-2xl inline-block mb-6">
                  <svg
                    className="w-10 h-10 text-[#c5a059]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <p className="text-gray-300 font-medium mb-4">
                  Select a loan type to analyze its terms
                </p>
                <select
                  value={selectedLoanType}
                  onChange={(e) => setSelectedLoanType(e.target.value)}
                  className="bg-[#0a192f] border border-white/20 rounded-xl px-6 py-3 text-white focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 min-w-[280px] text-center appearance-none cursor-pointer"
                >
                  <option value="" disabled>
                    Choose loan type...
                  </option>
                  {availableLoans.map((lt) => (
                    <option key={lt} value={lt}>
                      {lt}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-between items-center mt-6">
              <p className="text-gray-500 text-sm">
                {inputMode === "paste"
                  ? `${tosText.length} characters · ${tosText.split(/\s+/).filter(Boolean).length} words`
                  : inputMode === "upload"
                    ? selectedFile
                      ? `${selectedFile.name} · ${(selectedFile.size / 1024).toFixed(1)} KB`
                      : "No file selected"
                    : selectedLoanType || "No loan type selected"}
              </p>
              <div className="flex items-center gap-3">
                {inputMode === "loan" && selectedLoanType && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      window.open(
                        `${AGENTIC_SHIELD_URL}/loan-document/${encodeURIComponent(selectedLoanType)}`,
                        "_blank"
                      )
                    }
                    className="!px-8 !py-4"
                    icon={DocumentIcon}
                  >
                    Show Document
                  </Button>
                )}
                <Button
                  variant="primary"
                  onClick={handleScan}
                  disabled={!canScan && !isScanning}
                  className={`!px-8 !py-4 ${
                    !canScan && !isScanning ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  icon={isScanning ? undefined : ScanIcon}
                >
                  {isScanning ? (
                    <span className="flex items-center gap-3">
                      <svg
                        className="animate-spin w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Analyzing...
                    </span>
                  ) : (
                    "Scan Document"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Error Display */}
      {error && (
        <section className="py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-red-400 mb-1">
                  Analysis Failed
                </h3>
                <p className="text-gray-300">{error}</p>
                <p className="text-gray-500 text-sm mt-2">
                  Make sure the backend is running:{" "}
                  <code className="bg-white/10 px-2 py-0.5 rounded">
                    cd agentic-shield && uvicorn main:app --port 8001
                  </code>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results Section */}
      {scanComplete && (
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Red Flags */}
            <div className="mb-16">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-red-500/20 p-3 rounded-2xl">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Red Flags Detected
                  </h2>
                  <p className="text-gray-400">
                    {redFlags.length} potential GDPR violations found
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {redFlags.map((flag, idx) => {
                  const colors =
                    severityColors[flag.severity] || severityColors.medium;
                  return (
                    <div
                      key={idx}
                      className={`${colors.bg} ${colors.border} border rounded-2xl p-6`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`${colors.text} ${colors.bg} px-3 py-1 rounded-full text-xs font-bold`}
                          >
                            {colors.label}
                          </span>
                          <h3 className="text-lg font-bold text-white">
                            {flag.title}
                          </h3>
                        </div>
                        {flag.gdprArticle && (
                          <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full shrink-0">
                            {flag.gdprArticle}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-300 leading-relaxed">
                        {flag.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Generated Email */}
            <div className="bg-gradient-to-br from-[#c5a059]/20 to-[#c5a059]/5 rounded-[2.5rem] border border-[#c5a059]/30 p-8 md:p-12">
              <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-[#c5a059] p-3 rounded-2xl">
                    <SendIcon className="w-8 h-8 text-[#0a192f]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Generated GDPR Opt-Out Email
                    </h2>
                    <p className="text-gray-400">
                      Ready to send to the company&apos;s Data Protection
                      Officer
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={handleSendViaGmail}
                  className="!px-6"
                  icon={SendIcon}
                >
                  Open in Gmail
                </Button>
              </div>

              <div className="mb-6">
                <label className="text-sm text-gray-400 mb-2 block">
                  Recipient Email (leave empty for default: dpo@company.com)
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="e.g. dpo@company.com"
                  className="w-full bg-[#0a192f] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 text-sm"
                />
              </div>

              <div className="bg-[#0a192f] rounded-2xl p-6 border border-white/10">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                  {generatedEmail}
                </pre>
              </div>

              <div className="mt-8 flex items-center gap-3 text-gray-400">
                <Shield className="w-5 h-5 text-[#c5a059]" />
                <p className="text-sm">
                  This email is based on GDPR Articles 6, 7, 12, 13, 14, 17, 21,
                  22, and 44-49. Customize the bracketed sections before
                  sending.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GDPR Info Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Your <span className="text-[#c5a059]">GDPR Rights</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Understanding the rights that protect your personal data in the
              European Union
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Eye className="w-6 h-6" />,
                title: "Right to Access",
                desc: "Request a copy of all personal data a company holds about you.",
              },
              {
                icon: <Lock className="w-6 h-6" />,
                title: "Right to Erasure",
                desc: "Request deletion of your data when no longer necessary.",
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: "Right to Object",
                desc: "Object to processing for marketing or profiling purposes.",
              },
              {
                icon: <DocumentIcon className="w-6 h-6" />,
                title: "Right to Portability",
                desc: "Receive your data in a portable, machine-readable format.",
              },
            ].map((right, i) => (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:border-[#c5a059]/30 transition-all group"
              >
                <div className="bg-[#c5a059]/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-[#0a192f] transition-all">
                  {right.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {right.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">{right.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-[#c5a059]" />
            <span className="text-xl font-bold text-white">
              Apex<span className="text-[#c5a059]">Bank</span>
            </span>
          </div>
          <p className="text-gray-500">
            © 2026 ApexBank. Agentic Contract Shield — Protecting your digital
            rights.
          </p>
        </div>
      </footer>
    </div>
  );
}
