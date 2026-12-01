"use client";
import React from "react";
import Sidebar from "./Sidebar";
import DashHeader from "./Dashheader";
import { UseAdminGuard } from "@/hooks/UseAdminGuard";

function Publiclayout({ children }: { children: React.ReactNode }) {
  return <main>{children}</main>;
}

export default Publiclayout;
