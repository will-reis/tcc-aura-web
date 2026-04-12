import { useState } from "react";
import ControlCard from "./components/ControlCard";
import auditResults from "./data/auditResults.json";
import Dashboard from "./components/Dashboard";

function App() {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans">
      {/* SIDEBAR (Menu Lateral) */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10">
        <div className="p-6">
          <h1 className="text-3xl font-bold tracking-wider text-blue-400">
            AURA
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">
            NIST Copilot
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
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
              WR
            </div>
            <div>
              <p className="text-sm font-medium">Willian Reis</p>
              <p className="text-xs text-slate-500">Auditor Chefe</p>
            </div>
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
                    Simular Upload & Ver Resultados
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TELA DE RESULTADOS (Onde entrará o JSON) */}
          {activeTab === "results" && (
            <div className="p-8 max-w-6xl mx-auto">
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
                {auditResults.map((item) => (
                  <ControlCard key={item.id} data={item} />
                ))}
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
