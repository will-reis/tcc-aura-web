import { useState } from "react";

export default function Login({ onLogin, apiBaseUrl }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Tentativa de login genérica na API
      // Adapte a rota ("/api/auth/login", "/api/token", etc.) e os campos (username/email, password)
      // de acordo com as especificações exatas do seu backend.
      const response = await fetch(`${apiBaseUrl}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        let errorMessage = "Credenciais inválidas. Tente novamente.";
        try {
          const data = await response.json();
          errorMessage = data.detail || data.message || errorMessage;
        } catch {
          // Ignorar se não for JSON
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      // O backend pode retornar um token JWT ou cookie.
      // Se usar token JWT, guarde no localStorage e mande nas rotas na prop headers.
      if (data.token) {
        localStorage.setItem("aura_token", data.token);
      }

      onLogin(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao tentar realizar login",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-100 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-wider text-blue-600 mb-2">
            AURA
          </h1>
          <p className="text-sm text-slate-500 uppercase tracking-widest">
            Automated Risk Assessment
          </p>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
          Login
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              className="block text-sm font-medium text-slate-700 mb-1"
              htmlFor="username"
            >
              Usuário
            </label>
            <input
              id="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="Digite seu usuário ou e-mail"
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium text-slate-700 mb-1"
              htmlFor="password"
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="Digite sua senha"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 rounded-lg font-medium transition-colors"
          >
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
