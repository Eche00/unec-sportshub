"use client";

import AdminHeader from "@/components/AdminHeader";
import AdminSidebar from "@/components/AdminSidebar";
import { AnimatePresence, motion } from "framer-motion";
import React, { useState } from "react";

function layout({ children }: { children: React.ReactNode }) {
  const [openSideBar, setOpenSideBar] = useState<boolean>(false);

  return (
    <main>
      <AdminHeader openSideBar={openSideBar} setOpenSideBar={setOpenSideBar} />
      <AnimatePresence>
        {openSideBar && (
          <motion.div onClick={(e) => e.stopPropagation()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-50">
            <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <AdminSidebar setOpenSideBar={setOpenSideBar} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="bg-[var(--background)] min-h-screen pt-20">{children}</main>
    </main>
  );
}

export default layout;
