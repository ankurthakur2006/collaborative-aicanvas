import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  getWorkspaces,
  create,
  getById,
  update,
  remove,
  getMembers,
  inviteMember,
  updateMemberRole,
  removeMember,
} from "../controllers/workspace.controller";
import {
  getWorkspaceCanvases,
  createWorkspaceCanvas,
} from "../controllers/canvas.controller";

const router = Router();

router.use(authenticate);

router.get("/", getWorkspaces);
router.post("/", create);
router.get("/:id", getById);
router.patch("/:id", update);
router.delete("/:id", remove);

router.get("/:id/members", getMembers);
router.post("/:id/members", inviteMember);
router.patch("/:id/members/:userId", updateMemberRole);
router.delete("/:id/members/:userId", removeMember);

router.get("/:id/canvases", getWorkspaceCanvases);
router.post("/:id/canvases", createWorkspaceCanvas);

export default router;
