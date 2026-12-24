# European Accessibility Act (EAA) Compliance

## Scope and enforcement

The European Accessibility Act (EAA, Directive 2019/882) applies to digital
services (websites, apps, e-commerce, online banking, and similar services)
sold in the EU. Mandatory compliance starts on June 28, 2025. It covers
accessible UI and functionality, compatibility with assistive technologies,
and non-discrimination in access to digital services. Enforcement can bring
legal penalties, financial sanctions, and exclusion from EU markets.

## Legal chain and target

- The EAA points at **EN 301 549**.
- The harmonized edition of EN 301 549 references **WCAG 2.1 AA**.
- This framework targets **WCAG 2.2 AA**, which covers WCAG 2.1 except
  **4.1.1 Parsing**, removed as obsolete in WCAG 2.2.
- Check the current EN 301 549 edition at adoption time; this guide does not
  pin an edition that may have moved.

## WCAG 2.2 criteria and their homes

| Criterion | Name                                 | Level | Home                                         |
| --------- | ------------------------------------ | ----- | -------------------------------------------- |
| 2.4.11    | Focus Not Obscured (Minimum)         | AA    | [SKILL.md](./SKILL.md) §3.2 Focus            |
| 2.4.12    | Focus Not Obscured (Enhanced)        | AAA   | [SKILL.md](./SKILL.md) §3.2 Focus            |
| 2.4.13    | Focus Appearance                     | AAA   | [SKILL.md](./SKILL.md) §5 Focus Indicator    |
| 2.5.7     | Dragging Movements                   | AA    | [SKILL.md](./SKILL.md) §3.2 Input            |
| 2.5.8     | Target Size (Minimum)                | AA    | [SKILL.md](./SKILL.md) §3.2 Input            |
| 3.2.6     | Consistent Help                      | A     | [SKILL.md](./SKILL.md) §3.3 Predictability   |
| 3.3.7     | Redundant Entry                      | A     | [SKILL.md](./SKILL.md) §3.3 Input assistance |
| 3.3.8     | Accessible Authentication (Minimum)  | AA    | [SKILL.md](./SKILL.md) §3.3 Input assistance |
| 3.3.9     | Accessible Authentication (Enhanced) | AAA   | [SKILL.md](./SKILL.md) §3.3 Input assistance |

## Using this guide

Run the [SKILL.md](./SKILL.md) verification workflow for every change and
record justified deviations in [templates/EXCEPTIONS.md](./templates/EXCEPTIONS.md).
For EU-market products, confirm the EAA legal chain and the current EN 301 549
edition before making a conformance claim.
