/** Labeled pairs for the five rule-backend-nestjs guardrails. */

const SKILL = "rule-backend-nestjs";
const CONTROLLER = "src/users/users.controller.ts";
const ORDERS = "src/orders/orders.controller.ts";
const BOOT = "src/main.ts";
const BODY = "skills/rule-backend-nestjs/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_NESTJS_CORPUS = [
  {
    rule: "nestjs-authz-in-guard",
    skill: SKILL,
    label: "bad",
    fileName: CONTROLLER,
    why: "a role check sits inside the controller method with no guard",
    code: '@Controller("users")\nexport class UsersController {\n  @Get(":id")\n  findOne(@Param("id") id: string) {\n    if (this.currentUser.role !== "admin") throw new ForbiddenException();\n    return this.usersService.findOne(id);\n  }\n}\n',
  },
  {
    rule: "nestjs-authz-in-guard",
    skill: SKILL,
    label: "good",
    fileName: CONTROLLER,
    why: "authorization lives in RolesGuard and the route uses @UseGuards",
    code: '@Injectable()\nexport class RolesGuard implements CanActivate {\n  canActivate(context: ExecutionContext): boolean {\n    return context.switchToHttp().getRequest().user?.role === "admin";\n  }\n}\n@Controller("users")\nexport class UsersController {\n  @Get(":id")\n  @UseGuards(RolesGuard)\n  findOne(@Param("id") id: string) { return this.usersService.findOne(id); }\n}\n',
  },
  {
    rule: "nestjs-dto-validation",
    skill: SKILL,
    label: "bad",
    fileName: CONTROLLER,
    why: "the request body is typed as any with no DTO class",
    code: '@Controller("users")\nexport class UsersController {\n  @Post()\n  create(@Body() body: any) { return this.usersService.create(body); }\n}\n',
  },
  {
    rule: "nestjs-dto-validation",
    skill: SKILL,
    label: "good",
    fileName: CONTROLLER,
    why: "the body is a DTO class with class-validator decorators",
    code: 'export class CreateUserDto {\n  @IsEmail() email: string;\n}\n@Controller("users")\nexport class UsersController {\n  @Post()\n  create(@Body() dto: CreateUserDto) { return this.usersService.create(dto); }\n}\n',
  },
  {
    rule: "nestjs-no-logic-in-controller",
    skill: SKILL,
    label: "bad",
    fileName: ORDERS,
    why: "the controller branches and saves through the repository",
    code: '@Controller("orders")\nexport class OrdersController {\n  @Post()\n  async create(@Body() dto: CreateOrderDto) {\n    if (dto.total <= 0) throw new BadRequestException();\n    return this.ordersRepository.save(dto);\n  }\n}\n',
  },
  {
    rule: "nestjs-no-logic-in-controller",
    skill: SKILL,
    label: "good",
    fileName: ORDERS,
    why: "the controller delegates to the service",
    code: '@Controller("orders")\nexport class OrdersController {\n  constructor(private readonly ordersService: OrdersService) {}\n  @Post()\n  create(@Body() dto: CreateOrderDto) { return this.ordersService.create(dto); }\n}\n',
  },
  {
    rule: "nestjs-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the testing section delegates coverage policy without an owner",
    code: "## NestJS Testing\n\n- Coverage targets: unit 80%, integration 60%\n",
  },
  {
    rule: "nestjs-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the testing section names rule-devops-testing and keeps the harness",
    code: "## NestJS Testing\n\nRunner and coverage policy belong to rule-devops-testing; keep only Test.createTestingModule().\n",
  },
  {
    rule: "nestjs-validation-pipe",
    skill: SKILL,
    label: "bad",
    fileName: BOOT,
    why: "the bootstrap registers no ValidationPipe",
    code: "async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n",
  },
  {
    rule: "nestjs-validation-pipe",
    skill: SKILL,
    label: "good",
    fileName: BOOT,
    why: "the bootstrap registers a global ValidationPipe",
    code: "async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));\n  await app.listen(3000);\n}\n",
  },
];
