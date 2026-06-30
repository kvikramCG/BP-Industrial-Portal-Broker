import killPort from "kill-port";

const port = Number(process.env.PORT || 3000);

try {
  await killPort(port);
  console.log(`Freed port ${port} before dev startup.`);
} catch {
  // Ignore when no process is bound or when kill is not required.
  console.log(`Port ${port} was already free.`);
}
