---
name: rule-data-validation
description: >-
  Use when validating international business data. Covers email, phone, VAT, tax IDs, postal codes, IBAN/SEPA, payment cards, and national identifiers with cited standards and shared schemas.
tags:
  - "data"
  - "validation"
  - "business-rules"
  - "international"
  - "vat"
  - "address"
  - "phone"
  - "tax-id"
  - "iban"
  - "payments"
  - "compliance"
  - "eu"
frameworks: [all]
guardrails:
  - validation-checksum-required
  - validation-unsourced-pattern
---

# rule-data-validation - Business Data Validation Patterns

Validate the shape and format of business values before they reach storage or a
downstream system. Each section cites the standard or authority behind its
patterns; the schemas are written once and shared by the browser form and the
server handler. Runtime boundary validation and the trust model stay with
[rule-backend-security](../rule-backend-security/SKILL.md); database constraints
come from the `rule-data-*` leaves; locale formatting stays with
[rule-styleguide-i18n](../rule-styleguide-i18n/SKILL.md).

## Table of Contents

1. [Email](#1-email)
2. [Phone Numbers](#2-phone-numbers)
3. [Postal Codes](#3-postal-codes)
4. [VAT Numbers](#4-vat-numbers)
5. [Tax and National Identifiers](#5-tax-and-national-identifiers)
6. [Bank Accounts: IBAN and SEPA](#6-bank-accounts-iban-and-sepa)
7. [Payment Cards](#7-payment-cards)
8. [Address and Entity Schemas](#8-address-and-entity-schemas)
9. [Library Integration](#9-library-integration)

---

## 1. Email

Standards: RFC 5322 (address syntax) and RFC 5321 (practical length and domain
rules). Keep the local part case-sensitive in principle, but normalize trimmed
input to lowercase for business matching.

- Maximum total length: 254 characters; local part 64; each DNS label 63.
- Reject leading, trailing or consecutive dots in the local part and forbid
  whitespace and control characters.
- Disposable-domain blocking is an optional policy layer, not an RFC check.

```regex
^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$
```

```typescript
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(254, "Email must not exceed 254 characters")
  .email("Invalid email format")
  .transform((v) => v.toLowerCase());
```

## 2. Phone Numbers

Standard: ITU-T E.164 for international dialing format; per-country patterns
come from national numbering plans. Store numbers in E.164 (`+` plus digits,
max 15 digits) and let the UI show national formatting through
`Intl.NumberFormat` owned by `rule-styleguide-i18n`.

```regex
^\+[1-9]\d{1,14}$
```

| Country   | E.164 Example    | Pattern             | Source                |
| --------- | ---------------- | ------------------- | --------------------- |
| Italy     | `+390612345678`  | `^\+39\d{9,10}$`    | IT national numbering |
| UK        | `+442079460958`  | `^\+44\d{10}$`      | UK national numbering |
| US/CA     | `+12125550198`   | `^\+1\d{10}$`       | NANP numbering plan   |
| Germany   | `+4930123456`    | `^\+49\d{10,11}$`   | DE national numbering |
| France    | `+33123456789`   | `^\+33\d{9}$`       | FR national numbering |
| Spain     | `+34911234567`   | `^\+34\d{9}$`       | ES national numbering |
| Australia | `+61212345678`   | `^\+61\d{9}$`       | AU national numbering |
| Japan     | `+81312345678`   | `^\+81\d{9,10}$`    | JP national numbering |
| Brazil    | `+5511912345678` | `^\+55\d{10,11}$`   | BR national numbering |
| India     | `+919812345678`  | `^\+91\d{10}$`      | IN national numbering |
| Generic   | `+15551234567`   | `^\+[1-9]\d{6,14}$` | ITU-T E.164           |

```typescript
const countryPhoneSchemas: Record<string, z.ZodString> = {
  IT: z.string().regex(/^\+39\d{9,10}$/, "Invalid Italian phone number"),
  GB: z.string().regex(/^\+44\d{10}$/, "Invalid UK phone number"),
  US: z.string().regex(/^\+1\d{10}$/, "Invalid US phone number"),
  DE: z.string().regex(/^\+49\d{10,11}$/, "Invalid German phone number"),
  FR: z.string().regex(/^\+33\d{9}$/, "Invalid French phone number"),
  ES: z.string().regex(/^\+34\d{9}$/, "Invalid Spanish phone number"),
  INT: z.string().regex(/^\+[1-9]\d{6,14}$/, "Invalid international phone number"),
};

export function getPhoneSchema(countryCode: string): z.ZodString {
  return countryPhoneSchemas[countryCode] ?? countryPhoneSchemas.INT;
}
```

## 3. Postal Codes

Sources: national postal authority format rules (for example Royal Mail, USPS,
Poste Italiane, Australia Post) — one row per country; postal codes are not a
single international standard. Normalize spaces and case only after checking
the national pattern.

| Country     | Format               | Pattern                              | Example      |
| ----------- | -------------------- | ------------------------------------ | ------------ |
| Italy       | 5 digits             | `^\d{5}$`                            | `00100`      |
| UK          | Outcode + incode     | `^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$` | `SW1A 1AA`   |
| US          | 5 or 5+4 digits      | `^\d{5}(-\d{4})?$`                   | `10001-1234` |
| Canada      | A#A #A#              | `^[A-Z]\d[A-Z] \d[A-Z]\d$`           | `K1A 0B1`    |
| Germany     | 5 digits             | `^\d{5}$`                            | `10115`      |
| France      | 5 digits             | `^\d{5}$`                            | `75001`      |
| Spain       | 5 digits             | `^\d{5}$`                            | `28001`      |
| Australia   | 4 digits             | `^\d{4}$`                            | `2000`       |
| Japan       | 3-4 digits           | `^\d{3}-\d{4}$`                      | `100-0001`   |
| Brazil      | 5-3 digits           | `^\d{5}-\d{3}$`                      | `01310-100`  |
| India       | 6 digits             | `^\d{6}$`                            | `110001`     |
| Netherlands | 4 digits + 2 letters | `^\d{4}[A-Z]{2}$`                    | `1012AB`     |
| Switzerland | 4 digits             | `^\d{4}$`                            | `8001`       |

```typescript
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
```

## 4. VAT Numbers

Sources: EU VIES for real verification and each national tax authority's VAT
format (EU Council Directive 2006/112/EC framework). Format validation is local
and free; VIES confirmation is a network call and belongs in an explicit
verification step with error handling for timeouts and unavailable countries.

| Country | Format                              | Pattern               | Example          |
| ------- | ----------------------------------- | --------------------- | ---------------- |
| IT      | 11 digits                           | `^IT\d{11}$`          | `IT12345678901`  |
| DE      | 9 digits                            | `^DE\d{9}$`           | `DE123456789`    |
| FR      | 2 letters + 9 digits                | `^FR[A-Z]{2}\d{9}$`   | `FRAB123456789`  |
| ES      | 9 chars, letter/digit variants      | `^ES([A-Z]\d{8}       | \d{8}[A-Z])$`    | `ESX12345678` |
| NL      | 9 digits + B + 2 digits             | `^NL\d{9}B\d{2}$`     | `NL123456789B01` |
| BE      | 10 digits                           | `^BE\d{10}$`          | `BE0123456789`   |
| AT      | U + 8 digits                        | `^ATU\d{8}$`          | `ATU12345678`    |
| IE      | 7 digits + 1-2 letters              | `^IE\d{7}[A-Z]{1,2}$` | `IE1234567X`     |
| GB      | 9 or 12 digits, or GD/HA + 3 digits | `^GB(\d{9}            | \d{12}           | GD\d{3}       | HA\d{3})$` | `GB123456789` |
| PL      | 10 digits                           | `^PL\d{10}$`          | `PL1234567890`   |
| PT      | 9 digits                            | `^PT\d{9}$`           | `PT123456789`    |

```typescript
const vatSchemas: Record<string, z.ZodString> = {
  IT: z.string().regex(/^IT\d{11}$/, "Invalid Italian VAT"),
  DE: z.string().regex(/^DE\d{9}$/, "Invalid German VAT"),
  FR: z.string().regex(/^FR[A-Z]{2}\d{9}$/, "Invalid French VAT"),
  ES: z.string().regex(/^ES([A-Z]\d{8}|\d{8}[A-Z])$/, "Invalid Spanish VAT"),
  NL: z.string().regex(/^NL\d{9}B\d{2}$/, "Invalid Dutch VAT"),
  GB: z.string().regex(/^GB(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/, "Invalid UK VAT"),
};

export function validateVat(vatNumber: string, countryCode: string): boolean {
  const schema = vatSchemas[countryCode] ?? z.string().min(1);
  return schema.safeParse(vatNumber).success;
}
```

```typescript
// EU VIES production check: https://ec.europa.eu/taxation_customs/vies/
// SOAP WSDL: https://ec.europa.eu/taxation_customs/vies/checkVatService.wsdl
// Treat timeouts, member-state outages and unavailable services as unknown, not valid.
```

The shared template [validation-schemas.ts](assets/templates/validation-schemas.ts)
ships `checkVatVies(countryCode, vatNumber, fetchImpl)` and
`parseViesResponse(xml)`, so tests inject a mock fetch and cover both valid and
invalid answers without a live VIES call.

## 5. Tax and National Identifiers

Sources: national tax authority formats; checksums where the country defines
one (Italian Codice Fiscale under DPR 396/1974 and its Ministry of Economy
algorithm; Brazilian CPF/CNPJ Receita Federal check digits; Spanish NIF/NIE
mod-23 letter). A format match is not an identity proof.

| Country | Identifier                 | Format               | Check           |
| ------- | -------------------------- | -------------------- | --------------- |
| Italy   | Codice Fiscale             | 16 alphanumeric      | Check digit     |
| Italy   | Partita IVA                | 11 digits            | Format only     |
| UK      | Unique Taxpayer Reference  | 10 digits            | Format only     |
| US      | EIN                        | XX-XXXXXXX           | Format only     |
| US      | SSN                        | XXX-XX-XXXX          | Format only     |
| Germany | Steuer-ID                  | 11 digits            | Format only     |
| France  | Numero de Securite Sociale | 15 digits            | Format only     |
| Spain   | NIF/NIE                    | 9 chars              | mod-23 letter   |
| Canada  | SIN                        | XXX-XXX-XXX          | Luhn where used |
| Brazil  | CPF / CNPJ                 | 11 / 14 digits       | Check digits    |
| India   | PAN / Aadhaar              | 10 chars / 12 digits | Format only     |

```typescript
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
  const expected = String.fromCharCode(65 + (sum % 26));
  return value[15] === expected;
}
```

For countries without a published checksum, validate format only and verify
the identifier through the issuing registry or a second factor before treating
it as proof of identity.

## 6. Bank Accounts: IBAN and SEPA

Standards: ISO 13616 (IBAN structure), the SWIFT IBAN registry (country lengths
and BBAN layout) and ISO 7064 mod 97-10 for the check digits. A SEPA transfer
addresses the IBAN; BIC is needed only for legacy/cross-border routing and is
not part of the IBAN itself. A valid IBAN is not a valid open account.

| Country     | IBAN Length | Example                       |
| ----------- | ----------- | ----------------------------- |
| Italy       | 27          | `IT60X0542811101000000123456` |
| Germany     | 22          | `DE89370400440532013000`      |
| France      | 27          | `FR1420041010050500013M02606` |
| Spain       | 24          | `ES9121000418450200051332`    |
| Netherlands | 18          | `NL91ABNA0417164300`          |
| Belgium     | 16          | `BE68539007547034`            |
| Austria     | 20          | `AT611904300234573201`        |
| Ireland     | 22          | `IE29AIBK93115212345678`      |
| Portugal    | 25          | `PT50000201231234567890154`   |
| UK          | 22          | `GB29NWBK60161331926819`      |
| Switzerland | 21          | `CH9300762011623852957`       |
| Sweden      | 24          | `SE4550000000058398257466`    |

```typescript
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
```

The same mod-97 rule applies to SEPA payment addresses; when a bank requires a
BIC, validate its ISO 9362 shape separately and never infer it from the IBAN.

## 7. Payment Cards

Standards: ISO/IEC 7812 (issuer identification number and card number format)
and the Luhn checksum (ISO/IEC 7812-1 annex). Brand prefixes and lengths come
from the card network specifications.

| Brand            | Issuer prefix        | Length     |
| ---------------- | -------------------- | ---------- |
| Visa             | `4`                  | 13, 16, 19 |
| Mastercard       | `51-55`, `2221-2720` | 16         |
| American Express | `34`, `37`           | 15         |
| Discover         | `6011`, `65`         | 16-19      |
| JCB              | `3528-3589`          | 16-19      |

```typescript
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
```

A passing Luhn check is a format check: it never proves the card exists, is
authorized or has funds. Never store or log card numbers outside PCI-approved
tokenization; this skill validates shape at the edge, it does not replace the
payment processor's authorization or the boundary rules in
[rule-backend-security](../rule-backend-security/SKILL.md).

## 8. Address and Entity Schemas

Standards: ISO 3166-1 alpha-2 for country codes, national postal authority
formats for postal codes, and each national company/tax registry for entity
identifiers. Compose the domain schemas from sections 2-7 instead of writing a
second pattern.

```typescript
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

export const COUNTRIES = [
  { code: "IT", name: "Italy", locale: "it-IT" },
  { code: "GB", name: "United Kingdom", locale: "en-GB" },
  { code: "US", name: "United States", locale: "en-US" },
  { code: "DE", name: "Germany", locale: "de-DE" },
  { code: "FR", name: "France", locale: "fr-FR" },
  { code: "ES", name: "Spain", locale: "es-ES" },
  { code: "NL", name: "Netherlands", locale: "nl-NL" },
  { code: "BE", name: "Belgium", locale: "nl-BE" },
  { code: "CH", name: "Switzerland", locale: "de-CH" },
  { code: "AU", name: "Australia", locale: "en-AU" },
  { code: "JP", name: "Japan", locale: "ja-JP" },
  { code: "BR", name: "Brazil", locale: "pt-BR" },
  { code: "IN", name: "India", locale: "en-IN" },
] as const;
```

```typescript
export const italianCompanySchema = z
  .object({
    companyName: z.string().min(1).max(255),
    vatNumber: z.string().regex(/^\d{11}$/, "Partita IVA must be 11 digits"),
    taxCode: z.string().length(16).refine(validateItalianCodiceFiscale, "Invalid Codice Fiscale"),
    sdiCode: z.string().regex(/^[A-Z0-9]{7}$/, "SDI must be 7 alphanumeric chars"),
    pec: z.string().email().optional(),
    address: addressSchema.extend({ country: z.literal("IT"), postalCode: postalCodeSchemas.IT }),
  })
  .refine((data) => data.pec || data.sdiCode, { message: "Either PEC or SDI code is required" });

export const ukCompanySchema = z.object({
  companyName: z.string().min(1).max(255),
  companyNumber: z.string().regex(/^\d{8}$/, "Company number must be 8 digits"),
  vatNumber: z
    .string()
    .regex(/^GB(\d{9}|\d{12})$/, "Invalid UK VAT")
    .optional(),
  address: addressSchema.extend({ country: z.literal("GB"), postalCode: postalCodeSchemas.GB }),
});

export const usCompanySchema = z.object({
  companyName: z.string().min(1).max(255),
  ein: z.string().regex(/^\d{2}-\d{7}$/, "EIN must be XX-XXXXXXX"),
  address: addressSchema.extend({
    state: z.string().length(2, "State must be 2-letter code"),
    country: z.literal("US"),
    postalCode: postalCodeSchemas.US,
  }),
});
```

## 9. Library Integration

Sources: the documented APIs of Zod, Joi, Yup and class-validator; the shared
schema contract follows the Standard Schema interface where libraries support
it. Define the schema once in a shared module and import the same schema in the
client form and the server request handler: a duplicate pattern on each side
is the bug this rule prevents.

```typescript
// shared/validation/contact.ts - one schema for browser and server
import { z } from "zod";
export const contactSchema = z.object({
  email: emailSchema,
  phone: getPhoneSchema("IT"),
  address: addressSchema.extend({ postalCode: postalCodeSchemas.IT }),
});
```

| Library         | Use when                      | Install                                      |
| --------------- | ----------------------------- | -------------------------------------------- |
| Zod             | TypeScript client and server  | `pnpm add zod`                               |
| Joi             | Node.js backend services      | `pnpm add joi`                               |
| Yup             | React Native / form libraries | `pnpm add yup`                               |
| class-validator | NestJS DTO classes            | `pnpm add class-validator class-transformer` |

```typescript
// Joi server example
import Joi from "joi";
const schema = Joi.object({ email: Joi.string().email().required() });

// class-validator DTO example
import { IsEmail, MinLength } from "class-validator";
export class CreateUserDto {
  @IsEmail() email: string;
  @MinLength(2) name: string;
}
```

The shared schema owns the format. Request-boundary authorization and rate
limits stay with [rule-backend-security](../rule-backend-security/SKILL.md);
database `CHECK`/`UNIQUE` constraints stay with the data leaves; display
formatting stays with `rule-styleguide-i18n`; form UX stays with the frontend
leaf.

## See also

- [rule-backend-security](../rule-backend-security/SKILL.md) - request-boundary validation and trust model
- [rule-styleguide-i18n](../rule-styleguide-i18n/SKILL.md) - locale formatting with Intl
- [rule-data-sql](../rule-data-sql/SKILL.md) - database constraints and schema DDL
- [rule-frontend-react](../rule-frontend-react/SKILL.md) - React form implementation
- [rule-mcp](../rule/SKILL.md) - Central skill index
