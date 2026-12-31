/** Red suite for nestjs-dto-validation: request bodies are validated DTO classes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-nestjs")?.guardrails ?? []).find((entry) => entry.id === "nestjs-dto-validation");
assert.ok(rule, "rule not found: nestjs-dto-validation");
const check = (code, fileName = "src/users/users.controller.ts") => rule.check(code, { fileName });
test("nestjs-dto-validation rejects @Body() typed as any or without a DTO class", () => {
  for (const code of [
    '@Controller("users")\nexport class UsersController {\n  @Post()\n  create(@Body() body: any) { return this.usersService.create(body); }\n}\n',
    'interface CreateUserBody { email: string }\n@Controller("users")\nexport class UsersController {\n  @Post()\n  create(@Body() body: CreateUserBody) { return this.usersService.create(body); }\n}\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /DTO|validation|body|class-validator/i);
  }
});
test("nestjs-dto-validation accepts a DTO class and skips docs", () => {
  assert.equal(
    check(
      'export class CreateUserDto {\n  @IsEmail() email: string;\n}\n@Controller("users")\nexport class UsersController {\n  @Post()\n  create(@Body() dto: CreateUserDto) { return this.usersService.create(dto); }\n}\n',
    ).pass,
    true,
  );
  assert.match(check('@Controller("users") class C { @Post() create(@Body() body: any) {} }\n', "README.md").note, /skip/i);
});
