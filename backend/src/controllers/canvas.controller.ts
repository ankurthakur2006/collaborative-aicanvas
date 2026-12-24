import { Request, Response } from "express";
import {
  CanvasError,
  WorkspaceError,
  listWorkspaceCanvases,
  createCanvas,
  getCanvasDetails,
  updateCanvas,
  deleteCanvas,
  listCanvasObjects,
  createCanvasObject,
  updateCanvasObject,
  deleteCanvasObject,
} from "../services/canvas.service";

const handleError = (res: Response, error: unknown) => {
  if (error instanceof CanvasError) {
    return res.status(error.statusCode).json({
      success: false,
      error: { code: error.code, message: error.message },
      ...(error.latestObject !== undefined
        ? { latestObject: error.latestObject }
        : {}),
    });
  }
  if (error instanceof WorkspaceError) {
    return res.status(error.statusCode).json({
      success: false,
      error: { code: error.code, message: error.message },
    });
  }
  console.error("Canvas error:", error);
  return res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
  });
};

export const getWorkspaceCanvases = async (req: Request, res: Response) => {
  try {
    const canvases = await listWorkspaceCanvases(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: canvases });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createWorkspaceCanvas = async (req: Request, res: Response) => {
  try {
    const canvas = await createCanvas(
      req.user!.userId,
      String(req.params.id),
      req.body ?? {}
    );
    return res.status(201).json({ success: true, data: canvas });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getById = async (req: Request, res: Response) => {
  try {
    const canvas = await getCanvasDetails(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: canvas });
  } catch (error) {
    return handleError(res, error);
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const canvas = await updateCanvas(
      req.user!.userId,
      String(req.params.id),
      req.body ?? {}
    );
    return res.status(200).json({ success: true, data: canvas });
  } catch (error) {
    return handleError(res, error);
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const result = await deleteCanvas(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getObjects = async (req: Request, res: Response) => {
  try {
    const objects = await listCanvasObjects(
      req.user!.userId,
      String(req.params.id)
    );
    return res.status(200).json({ success: true, data: objects });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createObject = async (req: Request, res: Response) => {
  try {
    const obj = await createCanvasObject(
      req.user!.userId,
      String(req.params.id),
      req.body ?? {}
    );
    return res.status(201).json({ success: true, data: obj });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateObject = async (req: Request, res: Response) => {
  try {
    const obj = await updateCanvasObject(
      req.user!.userId,
      String(req.params.id),
      String(req.params.objectId),
      req.body ?? {}
    );
    return res.status(200).json({ success: true, data: obj });
  } catch (error) {
    return handleError(res, error);
  }
};

export const removeObject = async (req: Request, res: Response) => {
  try {
    const result = await deleteCanvasObject(
      req.user!.userId,
      String(req.params.id),
      String(req.params.objectId)
    );
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return handleError(res, error);
  }
};
