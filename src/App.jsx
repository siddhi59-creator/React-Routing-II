import { useEffect, useState } from "react";

/* ---------- Navbar ---------- */
function Navbar({ isLoggedIn }) {
  return (
    <nav style={styles.nav}>
      <a href="#/home" style={styles.link}>Home</a>

      {!isLoggedIn && (
        <a href="#/login" style={styles.link}>Login</a>
      )}

      {isLoggedIn && (
        <a href="#/todos" style={styles.link}>Todos</a>
      )}
    </nav>
  );
}

/* ---------- Pages ---------- */
function Home() {
  return <h1>Welcome to Home Page</h1>;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (email === "admin@gmail.com" && password === "admin@123") {
      localStorage.setItem("isLoggedIn", "true");
      onLogin();
      window.location.hash = "#/todos";
    } else {
      setError("Invalid email or password");
    }
  }

  return (
    <div>
      <h1>Login</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        <button>Login</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

function Todos({ onLogout }) {
  const [todos, setTodos] = useState([]);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/todos")
      .then(res => res.json())
      .then(data => setTodos(data.slice(0, 10)));
  }, []);

  return (
    <div>
      <h1>Todos</h1>
      <button onClick={onLogout}>Logout</button>

      <ul>
        {todos.map(todo => (
          <li
            key={todo.id}
            style={{ cursor: "pointer" }}
            onClick={() => (window.location.hash = `#/todos/${todo.id}`)}
          >
            {todo.title}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TodoDetails({ todoId }) {
  const [todo, setTodo] = useState(null);

  useEffect(() => {
    fetch(`https://jsonplaceholder.typicode.com/todos/${todoId}`)
      .then(res => res.json())
      .then(data => setTodo(data));
  }, [todoId]);

  if (!todo) return <p>Loading...</p>;

  return (
    <div>
      <h2>Todo Details</h2>
      <p><b>ID:</b> {todo.id}</p>
      <p><b>Title:</b> {todo.title}</p>
      <p><b>Status:</b> {todo.completed ? "Completed" : "Not Completed"}</p>
    </div>
  );
}

function NotFound() {
  return <h1>404 - Page Not Found</h1>;
}

/* ---------- App ---------- */
export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );

  useEffect(() => {
    function onHashChange() {
      setRoute(window.location.hash);
    }

    window.addEventListener("hashchange", onHashChange);

    if (!window.location.hash) {
      window.location.hash = "#/home";
    }

    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function logout() {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    window.location.hash = "#/login";
  }

  function renderPage() {
    if (route === "#/home") return <Home />;

    if (route === "#/login") {
      return <Login onLogin={() => setIsLoggedIn(true)} />;
    }

    if (route === "#/todos") {
      if (!isLoggedIn) {
        window.location.hash = "#/login";
        return null;
      }
      return <Todos onLogout={logout} />;
    }

    if (route.startsWith("#/todos/")) {
      if (!isLoggedIn) {
        window.location.hash = "#/login";
        return null;
      }
      const todoId = route.split("/")[2];
      return <TodoDetails todoId={todoId} />;
    }

    return <NotFound />;
  }

  return (
    <>
      <Navbar isLoggedIn={isLoggedIn} />
      <div style={{ padding: "20px" }}>
        {renderPage()}
      </div>
    </>
  );
}

/* ---------- Styles ---------- */
const styles = {
  nav: {
    padding: "15px",
    backgroundColor: "#1e293b",
    display: "flex",
    gap: "20px"
  },
  link: {
    color: "white",
    textDecoration: "none",
    fontWeight: "bold"
  }
};
