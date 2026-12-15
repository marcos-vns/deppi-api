import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";

export const AuthMiddleware: RequestHandler = (req, res, next) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      error: "Configuração de autenticação ausente no servidor",
    });
    return;
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      error: "Token não informado",
    });
    return;
  }

  const token = authHeader.trim().match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    res.status(401).json({
      error: "Formato do token inválido",
    });
    return;
  }

  try {
    const payload = jwt.verify(token, secret);

    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof payload.sub !== "string" ||
      !payload.sub.trim()
    ) {
      res.status(401).json({
        error: "Payload do token inválido",
      });
      return;
    }

    req.user = { id: payload.sub };

    next();
  } catch {
    res.status(401).json({
      error: "Token inválido ou expirado",
    });
  }
};