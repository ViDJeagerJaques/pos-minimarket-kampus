/**
 * TASK-031 — Preload terbatas untuk kandidat Electron.
 * Hanya mengekspos dua fungsi; TIDAK mengekspos Node, fs, SQLite, atau shell.
 * Renderer tetap memakai API HTTP lokal yang alamatnya diberikan main process.
 */
"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("POS_SPIKE", Object.freeze({
  getApiBaseUrl: () => ipcRenderer.invoke("pos:get-api-base-url"),
  openExternal: (target) => ipcRenderer.invoke("pos:open-external", target),
  retryStartup: () => ipcRenderer.invoke("pos:retry-startup"),
  exitApp: () => ipcRenderer.invoke("pos:exit-app"),
  chooseExcelFile: () => ipcRenderer.invoke("pos:choose-excel"),
  openExcelFile: (token) => ipcRenderer.invoke("pos:open-excel", token),
  // V2-WP-053: main meminta keputusan close ke renderer; renderer membalas
  // lewat submitCloseDecision. Tidak ada Node/fs/SQLite yang diekspos.
  onRequestClose: (callback) => {
    if (typeof callback !== "function") return () => {};
    const listener = (_event, attempt) => callback(attempt);
    ipcRenderer.on("pos:request-close", listener);
    return () => ipcRenderer.removeListener("pos:request-close", listener);
  },
  onCloseExpired: (callback) => {
    if (typeof callback !== "function") return () => {};
    const listener = () => callback();
    ipcRenderer.on("pos:close-expired", listener);
    return () => ipcRenderer.removeListener("pos:close-expired", listener);
  },
  submitCloseDecision: (decision) => ipcRenderer.invoke("pos:close-decision", decision),
}));
