import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export async function AuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "Token não informado",
    });
  }

  const parts = authHeader.split(" ");

  if (parts.length !== 2) {
    return res.status(401).json({
      error: "Erro no formato do token",
    });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme) || !token || token === "undefined" || token === "null") {
    return res.status(401).json({
      error: "Token inválido ou malformado",
    });
  }

  try {
    const cleanToken = token.replace(/^"|"$/g, "");

    const decoded = jwt.verify(
      cleanToken,
      process.env.JWT_SECRET!
    ) as { sub: string };

    req.user = {
      id: decoded.sub,
    };

    return next();
  } catch (err) {
    return res.status(401).json({
      error: "Token inválido ou expirado",
    });
  }
}
