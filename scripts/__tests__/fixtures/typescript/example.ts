/** Positive examples from rule-styleguide-typescript; compiled by tsc --noEmit. */

type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function parseAge(input: string): Result<number> {
  if (!/^\d+$/u.test(input)) {
    return { ok: false, error: new Error("Age must be digits") };
  }
  return { ok: true, value: Number(input) };
}

const parsed = parseAge("41");
if (!parsed.ok) {
  console.log(parsed.error.message);
} else {
  console.log(parsed.value);
}

type EventName = `on${Capitalize<"click" | "focus">}`;
const handlerName: EventName = "onClick";
type UserRoute = `/users/${string}`;
const route: UserRoute = "/users/41";

type UserId = string & { readonly __brand: "UserId" };

interface User {
  readonly id: UserId;
  name: string;
}

interface UserDto {
  id: string;
  display_name?: string;
}

function toUser(dto: UserDto): User {
  const id = dto.id as UserId;
  return { id, name: dto.display_name ?? "" };
}

type PublicUser = Omit<User, "name">;
type UserUpdate = Partial<Pick<User, "name">>;
type RouteHandlers = Record<UserRoute, () => void>;
type IsString<T> = T extends string ? true : false;
type Flags<T> = { [K in keyof T]?: boolean };

interface ApiResponse {
  result: { items: Array<{ id: number; name: string }> };
}

const handleResponse = (data: ApiResponse) => data.result.items.map((item) => item.name);

declare function fetchData(): Promise<unknown>;
function log(message: string): void {
  void message;
}

async function load(): Promise<void> {
  try {
    await fetchData();
  } catch (error: unknown) {
    if (error instanceof Error) {
      log(error.message);
    } else {
      log("Unknown failure");
    }
  }
}

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null && "id" in value;
}

type LoadState = { status: "loading" } | { status: "ready"; data: User } | { status: "error"; message: string };

function describeState(state: LoadState): string {
  switch (state.status) {
    case "loading":
      return "Loading";
    case "ready":
      return state.data.name;
    case "error":
      return state.message;
  }
}

function rename(input: Readonly<User>, name: string): User {
  return { ...input, name };
}

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

function label(user?: User): string {
  return user?.name ?? "Anonymous";
}

interface LegacyWindow {
  legacyField?: string;
}

const legacyWindow: LegacyWindow = {};
// @ts-expect-error -- legacy browser surface omits this field
legacyWindow.legacyField = 1;

void handlerName;
void route;
void toUser;
void parsed;
void handleResponse;
void load;
void isUser;
void describeState;
void rename;
void assertNever;
void label;
