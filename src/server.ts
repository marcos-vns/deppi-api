import { ensureRegistrationMigration } from "./registrationMigration";
import { app } from "./app";

if (process.env.RENDER === "true") await ensureRegistrationMigration();

const port = Number(process.env.PORT) || 3333;

app.listen(port, '0.0.0.0', () => {
  console.log("Server running");
});
