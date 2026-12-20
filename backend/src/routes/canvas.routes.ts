import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  getById,
  update,
  remove,
  getObjects,
  createObject,
  updateObject,
  removeObject,
} from "../controllers/canvas.controller";

const router = Router();

router.use(authenticate);

router.get("/:id", getById);
router.patch("/:id", update);
router.delete("/:id", remove);

router.get("/:id/objects", getObjects);
router.post("/:id/objects", createObject);
router.patch("/:id/objects/:objectId", updateObject);
router.delete("/:id/objects/:objectId", removeObject);

export default router;
