import { BrowserRouter, Routes, Route } from "react-router-dom";
import ThemeProvider from "./app/ThemeProvider";
import AuthProvider from "./app/AuthProvider";
import RequireAuth from "./app/RequireAuth";
import Home from "./pages/Home";
import Lists from "./pages/Lists";
import ListDetails from "./pages/ListDetails";
import Search from "./pages/Search";
import Profile from "./pages/Profile";
import Feed from "./pages/Feed";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import "./styles/globals.css";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/search" element={<Search />} />
            <Route path="/u/:handle" element={<Profile />} />
            <Route path="/feed" element={<Feed />} />
            <Route
              path="/lists"
              element={
                <RequireAuth>
                  <Lists />
                </RequireAuth>
              }
            />
            <Route
              path="/list/:id"
              element={
                <RequireAuth>
                  <ListDetails />
                </RequireAuth>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
