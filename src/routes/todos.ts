import { Router } from "express";
import {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
  userCreate,
} from "../controllers/todoController.js";

const router = Router();

router.route("/")
  .get(getTodos)
  .post(createTodo);

router.route("/:id")
  .get(getTodoById)
  .put(updateTodo)
  .delete(deleteTodo);

router.route("/user/create").post(userCreate);  

export default router;
