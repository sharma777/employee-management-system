import { useState } from "react";

function Login() {
  return (
    <div className="min-h-screen w-full bg-gray-100 flex flex-col items-center">

      {/* Logo */}
      <div className="pt-10">
        <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center">
          <span className="text-white text-2xl font-bold">
            EM
          </span>
        </div>
      </div>

      {/* Page Title */}
      <div className="text-center mt-8">
        <h1 className="text-5xl font-bold text-gray-900">
          Employee
        </h1>

        <h1 className="text-5xl font-bold text-gray-900 mt-2">
          Management
        </h1>

        <p className="text-lg text-gray-500 mt-6">
          Sign in to manage your employees
        </p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-xl px-4 mt-10 mb-10">
        <div className="bg-white rounded-2xl shadow-lg p-10">

          <h2 className="text-3xl font-semibold text-center text-gray-900">
            Welcome back
          </h2>

          <p className="text-center text-gray-500 mt-3">
            Please enter your details to continue.
          </p>

          {/* Email */}
          <div className="mt-8">
            <label
              htmlFor="email"
              className="block text-gray-700 font-semibold mb-2"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              defaultValue="admin@thinkare.com"
              className="w-full h-14 px-4 bg-blue-50 border border-gray-300
                         rounded-xl focus:outline-none focus:ring-2
                         focus:ring-blue-500"
            />
          </div>

          {/* Password */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">

              <label
                htmlFor="password"
                className="text-gray-700 font-semibold"
              >
                Password
              </label>

              <button
                type="button"
                className="text-blue-600 font-semibold hover:text-blue-700"
              >
                Forgot password?
              </button>

            </div>

            <input
              id="password"
              type="password"
              defaultValue="password"
              className="w-full h-14 px-4 bg-blue-50 border border-gray-300
                         rounded-xl focus:outline-none focus:ring-2
                         focus:ring-blue-500"
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-3 mt-6">

            <input
              id="remember"
              type="checkbox"
              className="w-5 h-5"
            />

            <label
              htmlFor="remember"
              className="text-gray-600"
            >
              Remember me
            </label>

          </div>

          {/* Login */}
          <button
            type="button"
            className="w-full h-14 mt-8 bg-blue-600
                       hover:bg-blue-700 text-white
                       font-semibold text-lg rounded-xl
                       transition duration-200"
         onClick={() => setIsLoggedIn(true)} >
            Sign In
          </button>

          {/* Footer */}
          <p className="text-center text-gray-500 mt-5">
            Employee Management System
          </p>

        </div>
      </div>

    </div>
  );
}

export default Login;