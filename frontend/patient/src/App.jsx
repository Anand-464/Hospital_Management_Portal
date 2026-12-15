
import { Outlet } from "react-router-dom";
import AutoLogin from "./components/AutoLogin";
import Navbar from "./components/Navbar";

function App() {
    return (
        <div className="app-layout">

            <AutoLogin />

            <div className="app-shell">

                <Navbar />

                <main className="app-main">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default App;
