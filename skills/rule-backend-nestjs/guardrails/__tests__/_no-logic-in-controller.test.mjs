/** Red suite for nestjs-no-logic-in-controller: controllers route and delegate only. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-nestjs")?.guardrails ?? []).find((entry) => entry.id === "nestjs-no-logic-in-controller");
assert.ok(rule, "rule not found: nestjs-no-logic-in-controller");
const check = (code, fileName = "src/orders/orders.controller.ts") => rule.check(code, { fileName });
test("nestjs-no-logic-in-controller rejects branching and persistence inside a controller", () => {
  const report = check(
    '@Controller("orders")\nexport class OrdersController {\n  @Post()\n  async create(@Body() dto: CreateOrderDto) {\n    if (dto.total <= 0) throw new BadRequestException();\n    return this.ordersRepository.save(dto);\n  }\n}\n',
  );
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /logic|controller|persistence|service/i);
});
test("nestjs-no-logic-in-controller accepts delegation and skips docs", () => {
  assert.equal(
    check(
      '@Controller("orders")\nexport class OrdersController {\n  constructor(private readonly ordersService: OrdersService) {}\n  @Post()\n  create(@Body() dto: CreateOrderDto) { return this.ordersService.create(dto); }\n}\n',
    ).pass,
    true,
  );
  assert.match(check('@Controller("orders") class C { @Post() create(@Body() dto: Dto) { if (dto.x) return this.repo.save(dto); } }\n', "README.md").note, /skip/i);
});
