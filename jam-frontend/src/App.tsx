import { createBrowserRouter, RouterProvider } from "react-router";
import "./App.css";
import { Home } from "./pages/Home";
import Room from "./pages/Room";
import { WebSocketProvider } from "./hooks/use-websocket";
import { WEBSOCKET_URL } from "./utils/constants";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/room",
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