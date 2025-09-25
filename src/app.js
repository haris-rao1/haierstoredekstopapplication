import express from "express";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import viewsRoutes from "./routes/viewroutes.js";
import inventoryRoutes from "./routes/inventryroutes.js";
import employeeRoutes from "./routes/employeeroutes.js"
import attendenceroutes from "./routes/attendenceroutes.js";
import paymentroutes from "./routes/paymentroutes.js";
import workAssignmentRoutes from "./routes/workAssignment.js";
import customerRoutes from "./routes/addAndViewCustomer.js";
import "./schedulers/messageShedular.js";

dotenv.config();

const app = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Detect production (packaged) mode
const isProd = process.env.NODE_ENV === "production" || process.resourcesPath;

// Set correct paths for views and static files
const viewsPath = isProd
  ? path.join(process.resourcesPath, "src", "views")
  : path.join(__dirname, "views");

const publicPath = isProd
  ? path.join(process.resourcesPath, "src", "public")
  : path.join(__dirname, "../public");

const scriptPath = isProd
  ? path.join(process.resourcesPath, "src", "views", "script")
  : path.join(__dirname, "views", "script");

  
  app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,  
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(cookieParser());
app.use(express.json({ limit: "16mb" }));
app.use(express.urlencoded({ extended: true, limit: "16mb" }));



// Set View Engine & Serve Static Files
app.set("view engine", "ejs");
app.set("views", viewsPath);

app.use(express.static(publicPath));
app.use("/script", express.static(scriptPath));

  
// Routes
app.use("/", viewsRoutes);
app.use("/inventory", inventoryRoutes);
app.use("/employee", employeeRoutes);
app.use("/attendence", attendenceroutes);
app.use("/transactions", paymentroutes);
app.use("/work-assignment", workAssignmentRoutes);
app.use("/customers", customerRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error("Error:", err.message);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});

export default app;