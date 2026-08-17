function Header({ title }) {
  return (
    <header className="w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-16 w-full items-center justify-between px-6">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
            EM
          </div>

          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {title}
            </h1>

            <p className="text-xs text-gray-500">
              Employee Management System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            🔔
          </button>

          <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
              K
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-800">
                Kannan
              </p>

              <p className="text-xs text-gray-500">
                Administrator
              </p>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}

export default Header;