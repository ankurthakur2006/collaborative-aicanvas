import { Request, Response } from "express";
import {
  WorkspaceError,
  listWorkspaces,
  createWorkspace,
  getWorkspaceDetails,
  updateWorkspace,
  deleteWorkspace,
  listWorkspaceMembers,
  inviteWorkspaceMember,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
} from "../services/workspace.service";

const handleError = (res: Response, error: unknown) => {
  if (error instanceof WorkspaceError) {
    return res.status(error.statusCode).json({
      success: false,
      error: { code: error.code, message: error.message },
    });
  }
  console.error("Workspace error:", error);
  return res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
  });
};

export const getWorkspaces = async (req: Request, res: Response) => {
  try {
    const workspaces = await listWorkspaces(req.user!.userId);
    return res.status(200).json({ success: true, data: workspaces });
  } catch (error) {
    return handleError(res, error);
  }
};

export const create = async (req: Request, res: Response) => {
  try {
    const workspace = await createWorkspace(req.user!.userId, req.body);
    return res.status(201).json({ success: true, data: workspace });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getById = async (req: Request, res: Response) => {
  try {
    const workspace = await getWorkspaceDetails(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: workspace });
  } catch (error) {
    return handleError(res, error);
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const workspace = await updateWorkspace(
      req.user!.userId,
      String(req.params.id),
      req.body
    );
    return res.status(200).json({ success: true, data: workspace });
  } catch (error) {
    return handleError(res, error);
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const result = await deleteWorkspace(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getMembers = async (req: Request, res: Response) => {
  try {
    const members = await listWorkspaceMembers(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: members });
  } catch (error) {
    return handleError(res, error);
  }
};

export const inviteMember = async (req: Request, res: Response) => {
  try {
    const member = await inviteWorkspaceMember(
      req.user!.userId,
      String(req.params.id),
      req.body
    );
    return res.status(201).json({ success: true, data: member });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateMemberRole = async (req: Request, res: Response) => {
  try {
    const member = await updateWorkspaceMemberRole(
      req.user!.userId,
      String(req.params.id),
      String(req.params.userId),
      req.body
    );
    return res.status(200).json({ success: true, data: member });
  } catch (error) {
    return handleError(res, error);
  }
};

export const removeMember = async (req: Request, res: Response) => {
  try {
    const result = await removeWorkspaceMember(
      req.user!.userId,
      String(req.params.id),
      String(req.params.userId)
    );
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
};
