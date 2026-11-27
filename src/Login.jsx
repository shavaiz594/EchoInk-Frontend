import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from './auth';

function Login({onLoginSuccess}) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const jwt = await login(username, password);

      onLoginSuccess(jwt);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Invalid username or password'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F3EA]">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-sm">

        <h1 className="text-3xl font-serif text-[#244C3C]">
          EchoInk
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome back to your personal archive.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label className="block mb-2">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label className="block mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Enter password"
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#244C3C] text-white p-3 rounded-lg"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

        </form>
          <div className="login-signup">
            <p>
              Don't have an account?
              <button
                type="button"
                onClick={() => navigate('/signup')}
              >
                Create Account
              </button>
            </p>
          </div>
      </div>
    </div>
  );
}

export default Login;
