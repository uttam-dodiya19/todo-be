import { Router } from "express";
import { getUsers, updateUserRole } from "../controllers/usersController.js";

const router = Router();
router.route("/users").get(getUsers);
router.route("/users/:id/role").patch(updateUserRole);

export default router;
