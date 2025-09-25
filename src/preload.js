const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("excelAPI", {
  exportHtmlTable: async (htmlTableString) =>
    await ipcRenderer.invoke("export-to-excel", htmlTableString),
});