import { app, BrowserWindow, dialog } from "electron";
import path from "path";
import { spawn } from "child_process";
import http from "http";
import { fileURLToPath } from "url";
import fs from "fs";
import { ipcMain } from "electron";
import * as XLSX from "xlsx";
import { JSDOM } from "jsdom";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function waitForServer(url, timeout = 450000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      http
        .get(url, res => {
          if (res.statusCode === 200) resolve();
          else retry();
        })
        .on("error", retry);
    };
    const retry = () => {
      if (Date.now() - start > timeout) reject(new Error(" Server timeout"));
      else setTimeout(check, 3000);
    };
    check();
  });
}

async function createWindow() {
  console.log("Electron isPackaged:", app.isPackaged);

  let serverScript;

  if (app.isPackaged) {
    serverScript = path.join(process.resourcesPath, "src", "index.js");
  } else {
    serverScript = path.join(__dirname, "index.js");
  }

  console.log("Starting server from:", serverScript);

  const nodeBinary = app.isPackaged
    ? path.join(process.resourcesPath, "node", "node.exe")
    : "node";

  if (app.isPackaged) {
    // 🛠️ Change working directory to a writable location
    const userDataPath = app.getPath("userData");
    const runtimePath = path.join(userDataPath, "runtime");

    if (!fs.existsSync(runtimePath)) {
      fs.mkdirSync(runtimePath);
    }

    console.log("Changing working directory to:", runtimePath);
    process.chdir(runtimePath);
  }

  if (!fs.existsSync(nodeBinary)) {
    console.error("node.exe not found at", nodeBinary);
  }

  if (!fs.existsSync(serverScript)) {
    console.error("Server script not found at", serverScript);
  }

  const server = spawn(nodeBinary, [serverScript], {
    cwd: app.isPackaged
      ? process.cwd() // runtimePath
      : path.dirname(serverScript),
    stdio: "inherit",
    shell: false,
  });

  server.on("error", err => console.error("Server failed:", err));
  server.on("close", code => console.log("Server exited with code:", code));

  // 🛑 Wait for backend server before continuing
  try {
    await waitForServer("http://localhost:3000", 15000);
  } catch (err) {
    console.error("Server did not start in time:", err);

    // dialog.showErrorBox(
    //   "Backend Server Error",
    //   "Failed to start the backend server.\nPlease check your internet or MongoDB connection."
    // );

    app.quit(); 
    return;
  }

  // ✅ Server ready, open frontend
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(process.resourcesPath, "assets", "icon.ico"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadURL("http://localhost:3000");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});


// Add this after your app.whenReady() block
ipcMain.on("save-excel", (event, data) => {
  try {
    const { buffer, defaultName } = data;
    
    dialog.showSaveDialog({
      title: 'Save Excel File',
      defaultPath: defaultName,
      filters: [{ name: 'Excel Files', extensions: ['xlsx'] }]
    }).then(result => {
      if (!result.canceled && result.filePath) {
        fs.writeFile(result.filePath, Buffer.from(buffer), (err) => {
          if (err) {
            console.error('Save error:', err);
            event.sender.send('excel-save-status', { success: false, error: err.message });
          } else {
            event.sender.send('excel-save-status', { success: true, path: result.filePath });
          }
        });
      }
    });
  } catch (error) {
    console.error('Excel save error:', error);
    event.sender.send('excel-save-status', { success: false, error: error.message });
  }
});


ipcMain.handle("export-to-excel", async (event, html) => {
  try {
    // Create workbook from HTML string (parse first)
    const table = new JSDOM(html).window.document.querySelector("table");
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.table_to_sheet(table);
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    // Show save dialog
    const result = await dialog.showSaveDialog({
      title: "Save Excel Report",
      defaultPath: "Report.xlsx",
      filters: [{ name: "Excel Files", extensions: ["xlsx"] }],
    });

    if (result.canceled || !result.filePath) {
      return { success: false, message: "User canceled save dialog" };
    }

    // Save file
    XLSX.writeFile(wb, result.filePath);
    return { success: true, path: result.filePath };
  } catch (error) {
    return { success: false, message: error.message };
  }
});
