/**
 * Shared validation schemas for browser and server.
 *
 * Standards: RFC 5322/5321 (email), ITU-T E.164 (phone), national postal
 * authorities (postal), EU VIES/national authorities (VAT), DPR 396/1974 and
 * national tax authorities (tax IDs), ISO 13616 + ISO 7064 mod-97 (IBAN),
 * ISO/IEC 7812 + Luhn (cards), ISO 3166-1 alpha-2 (countries).
 */
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(254, "Email must not exceed 254 characters")
  .email("Invalid email format")
  .transform((v) => v.toLowerCase());

export const phoneSchemas: Record<string, z.ZodString> = {
  IT: z.string().regex(/^\+39\d{9,10}$/, "Invalid Italian phone number"),
  GB: z.string().regex(/^\+44\d{10}$/, "Invalid UK phone number"),
  US: z.string().regex(/^\+1\d{10}$/, "Invalid US phone number"),
  DE: z.string().regex(/^\+49\d{10,11}$/, "Invalid German phone number"),
  FR: z.string().regex(/^\+33\d{9}$/, "Invalid French phone number"),
  ES: z.string().regex(/^\+34\d{9}$/, "Invalid Spanish phone number"),
  INT: z.string().regex(/^\+[1-9]\d{6,14}$/, "Invalid international phone number"),
};

export const postalCodeSchemas: Record<string, z.ZodString> = {
  IT: z.string().regex(/^\d{5}$/, "CAP must be 5 digits"),
  GB: z.string().regex(/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, "Invalid UK postcode"),
  US: z.string().regex(/^\d{5}(-\d{4})?$/, "Invalid US ZIP code"),
  CA: z.string().regex(/^[A-Z]\d[A-Z] \d[A-Z]\d$/, "Invalid Canadian postal code"),
  DE: z.string().regex(/^\d{5}$/, "Invalid German PLZ"),
  FR: z.string().regex(/^\d{5}$/, "Invalid French postal code"),
  ES: z.string().regex(/^\d{5}$/, "Invalid Spanish postal code"),
  AU: z.string().regex(/^\d{4}$/, "Invalid Australian postcode"),
  JP: z.string().regex(/^\d{3}-\d{4}$/, "Invalid Japanese postal code"),
  BR: z.string().regex(/^\d{5}-\d{3}$/, "Invalid Brazilian CEP"),
  IN: z.string().regex(/^\d{6}$/, "Invalid Indian PIN code"),
  NL: z.string().regex(/^\d{4}[A-Z]{2}$/, "Invalid Dutch postal code"),
  CH: z.string().regex(/^\d{4}$/, "Invalid Swiss postal code"),
};

export const vatSchemas: Record<string, z.ZodString> = {
  IT: z.string().regex(/^IT\d{11}$/, "Invalid Italian VAT"),
  DE: z.string().regex(/^DE\d{9}$/, "Invalid German VAT"),
  FR: z.string().regex(/^FR[A-Z]{2}\d{9}$/, "Invalid French VAT"),
  ES: z.string().regex(/^ES([A-Z]\d{8}|\d{8}[A-Z])$/, "Invalid Spanish VAT"),
  NL: z.string().regex(/^NL\d{9}B\d{2}$/, "Invalid Dutch VAT"),
  GB: z.string().regex(/^GB(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/, "Invalid UK VAT"),
};

export function getPhoneSchema(countryCode: string): z.ZodString {
  return phoneSchemas[countryCode] ?? phoneSchemas.INT;
}

export type ViesResult = "valid" | "invalid" | "unavailable";

/** Parse the <valid> element of an EU VIES checkVatResponse SOAP envelope. */
export function parseViesResponse(xml: string): ViesResult {
  const match = /<valid>\s*(true|false)\s*<\/valid>/i.exec(xml);
  if (!match) return "unavailable";
  return match[1].toLowerCase() === "true" ? "valid" : "invalid";
}

/** EU VIES client; inject `fetchImpl` in tests so no network call is made. */
export async function checkVatVies(countryCode: string, vatNumber: string, fetchImpl: typeof fetch = fetch): Promise<ViesResult> {
  const clean = (value: string) => String(value).replace(/[<>&]/g, "");
  const body =
    `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>` +
    `<checkVat xmlns="urn:ec.europa.eu:taxud:vies:services:checkVat:types">` +
    `<countryCode>${clean(countryCode)}</countryCode><vatNumber>${clean(vatNumber)}</vatNumber>` +
    `</checkVat></s:Body></s:Envelope>`;
  try {
    const response = await fetchImpl("https://ec.europa.eu/taxation_customs/vies/services/checkVatService", {
      method: "POST",
      headers: { "content-type": "text/xml" },
      body,
    });
    if (!response.ok) return "unavailable";
    return parseViesResponse(await response.text());
  } catch {
    return "unavailable";
  }
}

const IBAN_LENGTHS: Record<string, number> = {
  AT: 20,
  BE: 16,
  CH: 21,
  DE: 22,
  ES: 24,
  FR: 27,
  GB: 22,
  IE: 22,
  IT: 27,
  NL: 18,
  PT: 25,
  SE: 24,
};

/** ISO 13616 / ISO 7064 mod-97-10 IBAN check. */
export function validateIban(iban: string): boolean {
  const value = iban.replace(/\s+/g, "").toUpperCase();
  const country = value.slice(0, 2);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(value)) return false;
  if (IBAN_LENGTHS[country] !== value.length) return false;
  const rearranged = value.slice(4) + value.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const code = char >= "A" ? char.charCodeAt(0) - 55 : Number(char);
    remainder = (remainder * (code >= 10 ? 100 : 10) + code) % 97;
  }
  return remainder === 1;
}

export const ibanSchema = z.string().refine(validateIban, "Invalid IBAN");

/** ISO/IEC 7812 Luhn format check (not proof of authorization). */
export function luhnValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/[\s-]/g, "");
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export const cardSchema = z.string().refine(luhnValid, "Invalid card number");

const CF_ODD = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3];
const CF_EVEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

export function validateItalianCodiceFiscale(cf: string): boolean {
  const value = cf.trim().toUpperCase();
  if (!/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 15; i += 1) {
    const code = value.charCodeAt(i);
    const index = code >= 65 ? code - 65 : code - 48;
    const table = i % 2 === 0 ? CF_ODD : CF_EVEN;
    sum += table[index] ?? 0;
  }
  return value[15] === String.fromCharCode(65 + (sum % 26));
}

export const addressSchema = z.object({
  street: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  postalCode: z.string().min(1).max(20),
  province: z.string().max(100).optional().default(""),
  country: z.string().length(2, "Country must be ISO 3166-1 alpha-2"),
});

export const EU_COUNTRIES = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
] as const;
