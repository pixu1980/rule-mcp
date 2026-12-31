/** Mocked EU VIES client handles valid, invalid and unavailable answers. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { checkVatVies, parseViesResponse } from "../../assets/templates/validation-schemas.ts";

const mockedFetch = (valid) => async () => ({
  ok: true,
  text: async () => `<checkVatResponse><countryCode>IT</countryCode><valid>${valid}</valid></checkVatResponse>`,
});

test("parseViesResponse reads true/false and treats a malformed body as unavailable", () => {
  assert.equal(parseViesResponse("<checkVatResponse><valid>true</valid></checkVatResponse>"), "valid");
  assert.equal(parseViesResponse("<checkVatResponse><valid>false</valid></checkVatResponse>"), "invalid");
  assert.equal(parseViesResponse("<soap:Fault/>"), "unavailable");
});

test("checkVatVies handles both VIES answers with a mocked fetch", async () => {
  assert.equal(await checkVatVies("IT", "12345678901", mockedFetch(true)), "valid");
  assert.equal(await checkVatVies("IT", "12345678901", mockedFetch(false)), "invalid");
  assert.equal(
    await checkVatVies("IT", "12345678901", async () => {
      throw new Error("timeout");
    }),
    "unavailable",
  );
  assert.equal(await checkVatVies("IT", "12345678901", async () => ({ ok: false, text: async () => "" })), "unavailable");
});
