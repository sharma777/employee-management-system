import { useState } from "react";

import Login from "./components/Login";
import EmployeeList from "./components/EmployeeList";
import AddEmployee from "./components/AddEmployee";

interface User {
  id: number;
  name: string;
  email: string;
}

function App() {

  const [user, setUser] = useState<User | null>(() => {

    const storedUser = localStorage.getItem("user");

    return storedUser
      ? JSON.parse(storedUser)
      : null;
  });

  const [showAddEmployee, setShowAddEmployee] =
    useState(false);

  // -----------------------------
  // LOGIN
  // -----------------------------

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  // -----------------------------
  // LOGOUT
  // -----------------------------

  const handleLogout = () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
  };

  // -----------------------------
  // EMPLOYEE ADDED
  // -----------------------------

  const handleEmployeeAdded = () => {

    setShowAddEmployee(false);
  };

  // -----------------------------
  // LOGIN PAGE
  // -----------------------------

  if (!user) {
    return (
      <Login
        onLogin={handleLogin}
      />
    );
  }

  // -----------------------------
  // APPLICATION
  // -----------------------------

  return (
    <div className="min-h-screen bg-gray-100">

      {/* HEADER */}

      <header className="flex items-center justify-between bg-blue-600 px-8 py-4 text-white">

        <div>

          <h1 className="text-xl font-bold">
            Employee Management
          </h1>

          <p className="text-sm text-blue-100">
            Employee Management System
          </p>

        </div>

        <div className="flex items-center gap-4">

          <span>
            Welcome, {user.name}
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-white px-4 py-2 font-medium text-blue-600 hover:bg-blue-50"
          >
            Logout
          </button>

        </div>

      </header>

      {/* CONTENT */}

      <main>

        {showAddEmployee ? (

          <AddEmployee
            onEmployeeAdded={handleEmployeeAdded}
            onCancel={() =>
              setShowAddEmployee(false)
            }
          />

        ) : (

          <EmployeeList
            onAddEmployee={() =>
              setShowAddEmployee(true)
            }
          />

        )}

      </main>

    </div>
  );
}

export default App;