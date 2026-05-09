export default function ControlCard({ data }) {
  // Define a cor da badge baseado no status
  const getStatusColor = (status) => {
    if (status === "Não Avaliado")
      return "bg-rose-100 text-rose-700 border-rose-200";
    if (status === "Parcial")
      return "bg-amber-100 text-amber-700 border-amber-200";
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  };

  // Limpa os colchetes chatos da string de gaps (já que o Python exportou como string de array)
  const formatGaps = (gapsValue) => {
    if (!gapsValue || (Array.isArray(gapsValue) && gapsValue.length === 0)) {
      return "Nenhum gap identificado.";
    }

    if (Array.isArray(gapsValue)) {
      return gapsValue.join(" ");
    }

    return String(gapsValue).replace(/\[|\]|'/g, "");
  };

  const recommendations = Array.isArray(data.recomendacoes)
    ? data.recomendacoes
    : data.recomendacoes
      ? [String(data.recomendacoes)]
      : ["Sem recomendacoes fornecidas."];

  const categoryName = data.categoria
    ? data.categoria.split(" (")[0]
    : "Categoria nao informada";

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Cabeçalho do Card */}
      <div className="border-b border-slate-100 bg-slate-50/50 p-4 flex justify-between items-start">
        <div>
          <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            {data.funcao}
          </span>
          <h3 className="text-lg font-bold text-slate-800 mt-1 flex items-center gap-2">
            <span className="bg-slate-800 text-white px-2 py-0.5 rounded text-sm">
              {data.subcategoria_id || "--"}
            </span>
            {categoryName}
          </h3>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(data.nivel_maturidade)}`}
        >
          {data.nivel_maturidade}
        </span>
      </div>

      {/* Corpo do Card */}
      <div className="p-5 space-y-5">
        {/* Descrição do Controle */}
        <div>
          <p className="text-sm text-slate-600 italic">
            "{data.descricao || "Sem descricao."}"
          </p>
        </div>

        {/* Cenário Encontrado pela IA */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <title>Documento</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Análise do Cenário Atual (IA)
          </h4>
          <p className="text-sm text-slate-700">
            {data.cenario_atual || "Sem cenario informado."}
          </p>
        </div>

        {/* Gaps e Recomendações (Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Gaps */}
          <div className="border border-rose-100 bg-rose-50/30 p-4 rounded-lg">
            <h4 className="text-xs font-bold text-rose-600 uppercase mb-2 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <title>Aviso</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              Gaps Encontrados
            </h4>
            <p className="text-sm text-rose-800">{formatGaps(data.gaps)}</p>
          </div>

          {/* Recomendações */}
          <div className="border border-blue-100 bg-blue-50/30 p-4 rounded-lg">
            <h4 className="text-xs font-bold text-blue-600 uppercase mb-2 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <title>Raio</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Plano de Ação
            </h4>
            <ul className="list-disc list-inside text-sm text-blue-800">
              {recommendations.map((rec, index) => (
                <li key={`${rec}-${index + 1}`}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
