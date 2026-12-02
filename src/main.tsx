import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { terapkanTema } from "@/lib/tema";
import { usePengaturan } from "@/store/pengaturan";
import "./index.css";

// Terapkan tema tersimpan sebelum tampilan pertama, supaya tidak berkedip dari krem ke tema pilihan
terapkanTema(usePengaturan.getState().pengaturan.tema);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
