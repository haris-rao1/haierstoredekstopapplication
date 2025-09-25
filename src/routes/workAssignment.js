import express from "express";
import { addWorkAssignment, deleteWorkAssignment, getWorkAssignments, updateWorkAssignment } from "../controllers/workAssignmentController.js";
const router = express.Router();


router.get('/',getWorkAssignments);
  
router.post("/addWorkAssignment",addWorkAssignment)

router.delete("/:id",deleteWorkAssignment);

router.put("/:id",updateWorkAssignment);
   
export default router;