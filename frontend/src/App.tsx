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
    <main className="min-h-screen bg-gray-100">
      <EmployeeList
        onLogout={handleLogout}
        onAddEmployee={() => setShowAddEmployee(true)}
      />

      {showAddEmployee && (
        <AddEmployee
          onEmployeeAdded={handleEmployeeAdded}
          onCancel={() => setShowAddEmployee(false)}
        />
      )}
    </main>
  );
}

export default App;