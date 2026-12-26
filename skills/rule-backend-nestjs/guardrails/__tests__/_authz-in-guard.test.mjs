/** Red suite for nestjs-authz-in-guard: authorization lives in guards. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-nestjs")?.guardrails ?? []).find((entry) => entry.id === "nestjs-authz-in-guard");
assert.ok(rule, "rule not found: nestjs-authz-in-guard");
const check = (code, fileName = "src/users/users.controller.ts") => rule.check(code, { fileName });
test("nestjs-authz-in-guard rejects role checks in a controller or service", () => {
  const report = check(
    '@Controller("users")\nexport class UsersController {\n  @Get(":id")\n  findOne() {\n    if (this.currentUser.role !== "admin") throw new ForbiddenException();\n    return this.usersService.findOne();\n  }\n}\n',
  );
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /auth|guard|role|controller|service/i);
});
test("nestjs-authz-in-guard accepts a guard and skips docs", () => {
  assert.equal(
    check(
      '@Injectable()\nexport class RolesGuard implements CanActivate {\n  canActivate(context: ExecutionContext): boolean { return context.switchToHttp().getRequest().user?.role === "admin"; }\n}\n@Controller("users")\nexport class UsersController {\n  @Get(":id") @UseGuards(RolesGuard) findOne() { return this.usersService.findOne(); }\n}\n',
    ).pass,
    true,
  );
  assert.match(check('@Controller("users") class C { findOne() { if (this.user.role !== "admin") throw new Error(); } }\n', "README.md").note, /skip/i);
});
