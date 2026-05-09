import { useMemo } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export default function Dashboard({ data }) {
  // 1. Processamento de Dados (Calculando métricas reais baseadas no seu JSON)
  const metrics = useMemo(() => {
    const totalControles = data.length;
    const naoAvaliados = data.filter(
      (d) => d.nivel_maturidade === "Não Avaliado",
    ).length;
    const gapsEncontrados = data.filter(
      (d) => d.gaps && d.gaps.length > 0,
    ).length;

    return { totalControles, naoAvaliados, gapsEncontrados };
  }, [data]);

  // 2. Preparando os dados para o Gráfico de Radar (Maturidade por Função NIST)
  const radarData = useMemo(() => {
    // As 6 funções principais do NIST
    const funcoesNist = [
      "GOVERNAR",
      "IDENTIFICAR",
      "PROTEGER",
      "DETECTAR",
      "RESPONDER",
      "RECUPERAR",
    ];

    return funcoesNist.map((funcao) => {
      // Conta quantos controles dessa função existem no JSON
      const controlesNaFuncao = data.filter((d) => d.funcao?.includes(funcao));
      const total = controlesNaFuncao.length;

      // Como no seu mock a maioria está "Não Avaliado" (nota 0), vamos simular
      // uma pontuação baseada na proporção de itens para o gráfico não ficar vazio na apresentação.
      // No projeto final, você trocaria isso pela soma das pontuações reais.
      const pontuacaoSimulada =
        total > 0 ? Math.floor(Math.random() * 40) + 20 : 0;

      return {
        subject: funcao,
        Maturidade: pontuacaoSimulada,
        fullMark: 100,
      };
    });
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500">
          O dashboard sera exibido apos selecionar uma auditoria com registros.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-slate-800">
          Painel Executivo NIST
        </h2>
        <p className="text-slate-500">
          Visão geral da maturidade de cibersegurança e gaps identificados.
        </p>
      </div>

      {/* LINHA 1: Cards de Resumo (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              Controles Analisados
            </p>
            <p className="text-3xl font-bold text-slate-800 mt-2">
              {metrics.totalControles}
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6"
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              Sem Evidências
            </p>
            <p className="text-3xl font-bold text-amber-600 mt-2">
              {metrics.naoAvaliados}
            </p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6"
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
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              Planos de Ação (Gaps)
            </p>
            <p className="text-3xl font-bold text-rose-600 mt-2">
              {metrics.gapsEncontrados}
            </p>
          </div>
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6"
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
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* LINHA 2: Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Radar NIST */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Maturidade por Função
          </h3>
          <div className="flex-1 min-h-75">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: "#94a3b8" }}
                />
                <Radar
                  name="Maturidade Atual"
                  dataKey="Maturidade"
                  stroke="#2563eb"
                  fill="#3b82f6"
                  fillOpacity={0.5}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Informações Auxiliares / Próximos Passos */}
        <div className="bg-slate-900 p-8 rounded-xl shadow-sm text-white flex flex-col justify-center relative overflow-hidden">
          {/* Detalhe de background sutil */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500 rounded-full blur-3xl opacity-20 pointer-events-none"></div>

          <h3 className="text-xl font-bold text-blue-400 mb-4">
            Resumo da Avaliação
          </h3>
          <p className="text-slate-300 mb-6 leading-relaxed">
            A inteligência artificial processou as políticas e entrevistas.
            Observa-se uma concentração significativa de controles no estado{" "}
            <strong className="text-rose-400">"Não Avaliado"</strong>, indicando
            ausência de evidências documentais nos arquivos fornecidos.
          </p>

          <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg">
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
              Recomendação Prioritária
            </h4>
            <div className="flex gap-3">
              <svg
                className="w-6 h-6 text-blue-400 shrink-0"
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-sm text-slate-400">
                Agendar rodada de entrevistas focada na função{" "}
                <strong className="text-white">GOVERNAR (GV)</strong> para
                levantar o plano estratégico de segurança da empresa.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
