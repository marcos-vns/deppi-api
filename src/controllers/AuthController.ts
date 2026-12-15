import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { AuthService } from "../services/AuthService";
import { prisma } from "../lib/prisma";
import type { PublicRegistrationDto } from "@/schemas/public-registration.schema";
import { RegisterCivilServantDto } from "@/model/RegisterCivilServantDto";
import { string } from "zod";

export class AuthController {

  async registerPublic(request: Request, response: Response) {
    const registration: PublicRegistrationDto = request.body;
    const authService = new AuthService();

    try {
      const user = await authService.registerPublic(registration);
      return response.status(201).json(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          return response.status(409).json({ message: "E-mail já cadastrado" });
        }

        if (error.code === "P2025" || error.code === "P2018") {
          return response.status(500).json({ message: "Cadastro público indisponível" });
        }
      }

      throw error;
    }
  }

  async registerCivilServant(request: Request, response: Response, role: string) {
    try {
      const civilServant: RegisterCivilServantDto = request.body;

      if (!role || typeof role !== 'string') {
        return response.status(400).json({ message: "Role inválida ou ausente" });
      }

      const authService = new AuthService();

      const user = await authService.registerCivilServant(civilServant, role);

      response.status(201).json(user);
      return;
    } catch (error: any) {
      return response.status(400).json({ message: error.message || "Erro interno do servidor." });
    }

  }

  async login(request: Request, response: Response) {

    const { email, password } = request.body;

    const authService = new AuthService();

    const result = await authService.login(
      email,
      password
    );

    return result ? 
    response.status(200).json({
      "sucess": true,
      "data": {
        "token": result
      },
    })
    : response.status(422).json({
        "success": false,
        "error": {
          "code": "INVALID_CREDENTIALS",
          "message": "E-mail ou senha inválidos"
        },
    });

  }

  
async me(request: Request, response: Response) {

  const user = await prisma.user.findUnique({
    where: {
      id: request.user.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      roles: {
        select: {
          role: {
            select: {
              slug: true,
              name: true,
              permissions: {
                select: {
                  permission: {
                    select: {
                      slug: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    return response.status(401).json({
      "success": false,
      "error": {
        "code": "USER_NOT_FOUND",
        "message": "Usuário não encontrado",
      },
    });
  }

  const roles = user.roles.map(({ role }) => role.slug);

  const permissions = [
    ...new Set(
      user.roles.flatMap(({ role }) =>
        role.permissions.map(({ permission }) => permission.slug)
      )
    ),
  ];

  return response.status(200).json({
    "success": true,
    "data": {
      "id": user.id,
      "name": user.name,
      "email": user.email,
      "roles": roles,
      "permissions": permissions,
    },
  });
}

}
