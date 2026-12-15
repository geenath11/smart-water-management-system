import { Outlet } from "react-router-dom";

import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";

export default function RoleLayout() {
    return (
        <div className="app-layout">

            <Header />

            <div className="app-body">
                <Sidebar />

                <main className="app-content">
                    <Outlet />
                </main>
            </div>

        </div>
    );
}