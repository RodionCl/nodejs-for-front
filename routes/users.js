import { Router } from "express";
import * as userController from "../controllers/userController.js";
import * as exerciseController from "../controllers/exerciseController.js";

const router = Router();
router.get("/", userController.listUsers);
router.get("/:_id/logs", exerciseController.getUserExerciseLogs);
router.post("/:_id/exercises", exerciseController.createExercise);
router.get("/:id", userController.getUserById);
router.post("/", userController.createUser);

export default router;
