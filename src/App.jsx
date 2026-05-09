import { useCallback, useEffect, useState } from "react";
import ControlCard from "./components/ControlCard";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const API_AUDIT_ENDPOINT =
  import.meta.env.VITE_AUDIT_API_URL ??
  `${API_BASE_URL}/api/auditar/documentos`;
const API_AUDITS_ENDPOINT =
  import.meta.env.VITE_AUDITS_API_URL ?? `${API_BASE_URL}/api/auditorias`;

const POSSIBLE_RESULT_KEYS = [
  "resultados",
  "resultado",
  "data",
  "itens",
  "items",
  "auditoria",
  "controles",
  "documentos",
  "results",
];

const POSSIBLE_AUDIT_KEYS = ["auditorias", "data", "items", "results"];

const uniqueNormalizedUrls = (urls) => [
  ...new Set(
    urls.filter(Boolean).map((url) => String(url).replace(/\/+$/, "")),
  ),
];

const parseResponsePayload = async (response) => {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return { message: await response.text() };
};

const extractAuditsList = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    for (const key of POSSIBLE_AUDIT_KEYS) {
      const value = payload[key];

      if (Array.isArray(value)) {
        return value;
      }

      if (value && typeof value === "object") {
        if (Array.isArray(value.auditorias)) {
          return value.auditorias;
        }
      }
    }
  }

  return [];
};

const extractAuditResults = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    for (const key of POSSIBLE_RESULT_KEYS) {
      const value = payload[key];

      if (Array.isArray(value)) {
        return value;
      }

      if (value && typeof value === "object") {
        for (const nestedKey of POSSIBLE_RESULT_KEYS) {
          if (Array.isArray(value[nestedKey])) {
            return value[nestedKey];
          }
        }
      }
    }
  }

  return [];
};

const normalizeAuditItem = (item, index) => {
  const rawRecommendations = item?.recomendacoes;

  return {
    ...item,
    id:
      item?.id ??
      item?.registro_id ??
      item?.subcategoria_id ??
      `controle-${index + 1}`,
    recomendacoes: Array.isArray(rawRecommendations)
      ? rawRecommendations
      : typeof rawRecommendations === "string" && rawRecommendations.trim()
        ? [rawRecommendations]
        : ["Sem recomendacoes fornecidas."],
  };
};

const normalizeAuditSummary = (audit, index) => {
  const auditId =
    audit?.auditoria_id ??
    audit?.id ??
    audit?.uuid ??
    audit?.execucao_id ??
    `auditoria-${index + 1}`;

  return {
    ...audit,
    auditId,
    totalRegistros:
      Number(audit?.total_registros) ||
      (Array.isArray(audit?.registros) ? audit.registros.length : 0),
    dataAvaliacao:
      audit?.data_avaliacao ??
      audit?.data_execucao ??
      audit?.created_at ??
      audit?.updated_at ??
      "Data nao informada",
  };
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("aura_token"),
  );
  const [activeTab, setActiveTab] = useState("home");
  const [auditResults, setAuditResults] = useState([]);
  const [audits, setAudits] = useState([]);
  const [auditsEndpoint, setAuditsEndpoint] = useState(API_AUDITS_ENDPOINT);
  const [auditUploadEndpoint, setAuditUploadEndpoint] =
    useState(API_AUDIT_ENDPOINT);
  const [availableApiPaths, setAvailableApiPaths] = useState([]);
  const [selectedAuditId, setSelectedAuditId] = useState("");
  const [totalAuditorias, setTotalAuditorias] = useState(0);
  const [isLoadingAudits, setIsLoadingAudits] = useState(false);
  const [isLoadingAuditRecords, setIsLoadingAuditRecords] = useState(false);
  const [auditsError, setAuditsError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  const requestWithFallback = useCallback(
    async (candidateUrls, init, notFoundMessage) => {
      let firstNotFoundPayload = null;

      for (const url of candidateUrls) {
        const response = await fetch(url, init);
        const payload = await parseResponsePayload(response);

        if (response.status === 404) {
          firstNotFoundPayload = firstNotFoundPayload ?? payload;
          continue;
        }

        return { response, payload, url };
      }

      const responseMessage =
        firstNotFoundPayload?.detail || firstNotFoundPayload?.message || "";
      const routesHint =
        availableApiPaths.length > 0
          ? ` Rotas publicadas no backend: ${availableApiPaths.join(", ")}.`
          : "";

      throw new Error(
        `${responseMessage || notFoundMessage}${routesHint}`.trim(),
      );
    },
    [availableApiPaths],
  );

  useEffect(() => {
    const discoverApiPaths = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/openapi.json`);

        if (!response.ok) {
          return;
        }

        const payload = await response.json();
        const paths = Object.keys(payload?.paths ?? {});
        setAvailableApiPaths(paths);
      } catch {
        setAvailableApiPaths([]);
      }
    };

    discoverApiPaths();
  }, []);

  const fetchAuditsFromApi = useCallback(
    async (includeRegistros) => {
      const includeRegistrosValue = includeRegistros ? "true" : "false";
      const baseCandidates = uniqueNormalizedUrls([
        auditsEndpoint,
        API_AUDITS_ENDPOINT,
        `${API_BASE_URL}/api/auditorias`,
        `${API_BASE_URL}/auditorias`,
      ]);
      const candidateUrls = baseCandidates.flatMap((baseUrl) => [
        `${baseUrl}?include_registros=${includeRegistrosValue}`,
        `${baseUrl}/?include_registros=${includeRegistrosValue}`,
      ]);

      const { response, payload, url } = await requestWithFallback(
        candidateUrls,
        { method: "GET" },
        "Endpoint de auditorias nao encontrado.",
      );

      setAuditsEndpoint(url.split("?")[0].replace(/\/+$/, ""));

      if (!response.ok) {
        const message =
          payload?.detail ||
          payload?.message ||
          "Nao foi possivel consultar as auditorias.";
        throw new Error(message);
      }

      return payload;
    },
    [auditsEndpoint, requestWithFallback],
  );

  const loadAuditRecords = useCallback(
    async (auditId) => {
      if (!auditId) {
        setAuditResults([]);
        return;
      }

      setIsLoadingAuditRecords(true);
      setAuditsError("");

      try {
        const payload = await fetchAuditsFromApi(true);
        const fullAudits = extractAuditsList(payload);

        const selectedAudit = fullAudits.find((audit) => {
          const candidateId =
            audit?.auditoria_id ??
            audit?.id ??
            audit?.uuid ??
            audit?.execucao_id;
          return String(candidateId) === String(auditId);
        });

        if (!selectedAudit) {
          throw new Error(
            "Nao foi possivel localizar a auditoria selecionada.",
          );
        }

        const recordsSource =
          selectedAudit.registros ?? selectedAudit.resultados ?? selectedAudit;
        const normalizedResults =
          extractAuditResults(recordsSource).map(normalizeAuditItem);

        setAuditResults(normalizedResults);
      } catch (error) {
        setAuditsError(
          error instanceof Error
            ? error.message
            : "Erro ao carregar registros da auditoria.",
        );
        setAuditResults([]);
      } finally {
        setIsLoadingAuditRecords(false);
      }
    },
    [fetchAuditsFromApi],
  );

  const refreshAudits = useCallback(
    async (preferredAuditId = "") => {
      setIsLoadingAudits(true);
      setAuditsError("");

      try {
        const payload = await fetchAuditsFromApi(false);
        const auditsList = extractAuditsList(payload).map(
          normalizeAuditSummary,
        );

        setAudits(auditsList);
        setTotalAuditorias(payload?.total_auditorias ?? auditsList.length);

        if (auditsList.length === 0) {
          setSelectedAuditId("");
          setAuditResults([]);
          return;
        }

        setSelectedAuditId((current) => {
          if (
            preferredAuditId &&
            auditsList.some((audit) => audit.auditId === preferredAuditId)
          ) {
            return preferredAuditId;
          }

          if (
            current &&
            auditsList.some((audit) => audit.auditId === current)
          ) {
            return current;
          }

          return auditsList[0].auditId;
        });
      } catch (error) {
        setAuditsError(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as auditorias.",
        );
      } finally {
        setIsLoadingAudits(false);
      }
    },
    [fetchAuditsFromApi],
  );

  useEffect(() => {
    refreshAudits();
  }, [refreshAudits]);

  useEffect(() => {
    if (!selectedAuditId) {
      return;
    }

    loadAuditRecords(selectedAuditId);
  }, [selectedAuditId, loadAuditRecords]);

  const handleFilesChange = (event) => {
    const files = Array.from(event.target.files ?? []);
    setSelectedFiles(files);
    setUploadError("");
    setUploadSuccess("");
  };

  const handleUploadDocuments = async (event) => {
    event.preventDefault();

    if (selectedFiles.length === 0) {
      setUploadError("Selecione ao menos um documento para enviar.");
      return;
    }

    setIsUploading(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const baseCandidates = uniqueNormalizedUrls([
        auditUploadEndpoint,
        API_AUDIT_ENDPOINT,
        `${API_BASE_URL}/api/auditar/documentos`,
        `${API_BASE_URL}/auditar/documentos`,
      ]);
      const candidateUrls = baseCandidates.flatMap((baseUrl) => [
        baseUrl,
        `${baseUrl}/`,
      ]);

      const { response, payload, url } = await requestWithFallback(
        candidateUrls,
        {
          method: "POST",
          body: formData,
        },
        "Endpoint de envio de documentos nao encontrado.",
      );

      setAuditUploadEndpoint(url.replace(/\/+$/, ""));

      if (!response.ok) {
        const serverMessage =
          payload && typeof payload === "object"
            ? payload.detail || payload.message
            : "";
        throw new Error(
          serverMessage || "Nao foi possivel processar os documentos enviados.",
        );
      }

      const preferredAuditId =
        payload?.auditoria_id ?? payload?.id ?? payload?.execucao_id ?? "";

      await refreshAudits(preferredAuditId);
      setUploadSuccess(
        `${selectedFiles.length} documento(s) enviado(s) e auditado(s) com sucesso.`,
      );
      setActiveTab("results");
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Erro inesperado ao enviar os documentos.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("aura_token");
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <Login
        onLogin={() => setIsAuthenticated(true)}
        apiBaseUrl={API_BASE_URL}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans">
      {/* SIDEBAR (Menu Lateral) */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10">
        <div className="p-6">
          <h1 className="text-3xl font-bold tracking-wider text-blue-400">
            AURA
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">
            Automated Risk Assessment
          </p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3 ${activeTab === "home" ? "bg-blue-600 text-white font-medium shadow-md" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <title>Início</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            Início
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3 ${activeTab === "results" ? "bg-blue-600 text-white font-medium shadow-md" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <title>Resultados</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Resultados
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3 ${activeTab === "dashboard" ? "bg-blue-600 text-white font-medium shadow-md" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              role="presentation"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
              />
            </svg>
            Dashboard
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
                WR
              </div>
              <div>
                <p className="text-sm font-medium">Willian Reis</p>
                <p className="text-xs text-slate-500">Auditor Chefe</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-white transition-colors"
              title="Sair"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50/50">
        {/* CONTEÚDO DINÂMICO */}
        <div className="flex-1 overflow-auto">
          {/* TELA DE INÍCIO */}
          {activeTab === "home" && (
            <div className="p-10 max-w-5xl mx-auto mt-8">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10">
                <h2 className="text-3xl font-bold text-slate-800 mb-4">
                  Bem-vindo ao Aura
                </h2>
                <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                  O seu copiloto inteligente para auditorias de cibersegurança.
                  O Aura une o rigor do framework <strong>NIST CSF 2.0</strong>{" "}
                  com o poder da Inteligência Artificial Generativa local,
                  garantindo sigilo absoluto aos dados da sua empresa.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <title>Análise em Segundos</title>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-2">
                      Análise em Segundos
                    </h3>
                    <p className="text-sm text-slate-500">
                      Elimine horas de leitura manual. O Aura processa políticas
                      e entrevistas instantaneamente.
                    </p>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mb-4">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <title>Privacy-First</title>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-2">
                      Privacy-First (Local)
                    </h3>
                    <p className="text-sm text-slate-500">
                      Motor de inferência 100% local. Nenhum dado sensível
                      trafega pela internet pública.
                    </p>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <title>Rastreabilidade</title>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-2">
                      Rastreabilidade
                    </h3>
                    <p className="text-sm text-slate-500">
                      Cada recomendação aponta exatamente o documento e a fonte
                      que gerou a evidência.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-8 bg-blue-50 border-2 border-dashed border-blue-200 rounded-xl">
                  <h4 className="text-lg font-medium text-blue-900 mb-2">
                    Pronto para iniciar?
                  </h4>
                  <p className="text-sm text-blue-700 mb-6 text-center max-w-md">
                    Faça o upload do pacote de arquivos da empresa (Políticas,
                    Controles e Transcrições) para gerar o relatório NIST.
                  </p>

                  {/* BOTÃO MÁGICO - MUDA A ABA */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("results")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium shadow-md shadow-blue-500/30 transition-all flex items-center gap-2 transform hover:scale-105"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <title>Upload</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                      />
                    </svg>
                    Ir para Upload & Resultados
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TELA DE RESULTADOS */}
          {activeTab === "results" && (
            <div className="p-8 max-w-6xl mx-auto">
              <form
                onSubmit={handleUploadDocuments}
                className="mb-8 bg-white border border-slate-200 rounded-xl shadow-sm p-6"
              >
                <div className="flex flex-col gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">
                      Envio de Documentos
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Selecione os arquivos para auditoria e envie para a API.
                    </p>
                  </div>

                  <input
                    type="file"
                    multiple
                    onChange={handleFilesChange}
                    className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-700"
                  />

                  {selectedFiles.length > 0 && (
                    <p className="text-sm text-slate-600">
                      {selectedFiles.length} arquivo(s) selecionado(s):{" "}
                      {selectedFiles.map((file) => file.name).join(", ")}
                    </p>
                  )}

                  {uploadError && (
                    <p className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2">
                      {uploadError}
                    </p>
                  )}

                  {uploadSuccess && (
                    <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2">
                      {uploadSuccess}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isUploading}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
                    >
                      {isUploading ? "Enviando..." : "Enviar para auditoria"}
                    </button>
                  </div>
                </div>
              </form>

              <div className="mb-6 bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                  <div className="flex-1">
                    <label
                      htmlFor="audit-select"
                      className="block text-sm font-medium text-slate-700 mb-2"
                    >
                      Auditorias realizadas
                    </label>
                    <select
                      id="audit-select"
                      value={selectedAuditId}
                      onChange={(event) =>
                        setSelectedAuditId(event.target.value)
                      }
                      disabled={isLoadingAudits || audits.length === 0}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 disabled:bg-slate-100"
                    >
                      {audits.length === 0 ? (
                        <option value="">Nenhuma auditoria encontrada</option>
                      ) : (
                        audits.map((audit) => (
                          <option key={audit.auditId} value={audit.auditId}>
                            {`${audit.auditId} - ${audit.dataAvaliacao} (${audit.totalRegistros} controles)`}
                          </option>
                        ))
                      )}
                    </select>
                    <p className="text-xs text-slate-500 mt-2">
                      Total de auditorias: {totalAuditorias}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => refreshAudits(selectedAuditId)}
                    disabled={isLoadingAudits}
                    className="bg-slate-900 hover:bg-slate-700 disabled:bg-slate-400 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
                  >
                    {isLoadingAudits ? "Atualizando..." : "Atualizar lista"}
                  </button>
                </div>

                {auditsError && (
                  <p className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2 mt-4">
                    {auditsError}
                  </p>
                )}
              </div>

              <div className="mb-8 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">
                    Avaliação NIST CSF 2.0
                  </h2>
                  <p className="text-slate-500">
                    Resultados da auditoria e plano de ação gerados pela IA.
                  </p>
                </div>

                {/* Um badge mostrando quantos itens foram analisados */}
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm font-medium text-slate-700">
                  Total de Controles:{" "}
                  <span className="text-blue-600 font-bold">
                    {auditResults.length}
                  </span>
                </div>
              </div>

              {/* Renderizando a lista de cards dinamicamente */}
              <div className="flex flex-col gap-6">
                {isLoadingAuditRecords ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500">
                    Carregando resultados da auditoria selecionada...
                  </div>
                ) : auditResults.length === 0 ? (
                  <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500">
                    Nenhum resultado carregado. Selecione uma auditoria na lista
                    ou envie novos documentos.
                  </div>
                ) : (
                  auditResults.map((item, index) => (
                    <ControlCard
                      key={item.id || `controle-${index + 1}`}
                      data={item}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "dashboard" && (
            <div className="p-8">
              <Dashboard data={auditResults} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
