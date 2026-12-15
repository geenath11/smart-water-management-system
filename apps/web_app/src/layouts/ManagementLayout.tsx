import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import { Outlet } from "react-router-dom";
import "./ManagementLayout.css";
export default function ManagementLayout() {
    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-main">
                <Header />

                <main className="dashboard-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}