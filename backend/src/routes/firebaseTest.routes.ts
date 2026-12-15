
import { Router } from "express";
import { testFirebase } from "../controllers/firebaseTest.controller.js";

const router = Router();

router.get("/connection", testFirebase);

export default router;
