import { createBrowserRouter, RouterProvider } from "react-router";
import "./App.css";
import { Home } from "./pages/Home";
import Room from "./pages/Room";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/room/:roomId",
    element: <Room />,
  },
]);


function App() {
  return (
    <main className="app">
      <RouterProvider router={router} />
    </main>
  );
}

export default App; 