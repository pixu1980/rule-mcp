# Visual Perception, Color & Contrast Guide

> **Scope:** OKLCH color model, Delta E, APCA contrast, chart redundancy, colorblindness QA | **WCAG:** 1.4.1, 1.4.3, 1.4.11

| APG pattern | Native first         | Verdict |
| ----------- | -------------------- | ------- |
| None        | n/a - no APG pattern | n/a     |

## 1. Color Models and Perceptual Distance

Use the **OKLCH** color space (Luminance, Chroma, Hue), which is perceptually uniform.

- **Luminance Difference (L):** Most important factor for readability. Contrast must come first from the difference between "light" and "dark", then from the Hue.
- **Delta E (ΔE):** Measure of distance between two colors.
  - **ΔE > 20:** Noticeable difference for most users.
  - **ΔE > 40:** High-security difference for colorblind users.

## 2. Visual Redundancy and Patterns (Charts)

Charts and dashboards **MUST NOT** rely exclusively on colors to differentiate data series.

### Strategies for Charts

- **Lines:** Use dashed, dotted, and different thicknesses.
- **Markers:** Use distinct shapes (circles, triangles, squares, X).
- **Areas:** Use textures/hatch patterns instead of adjacent solid colors.
- **Guideline:** If printed in black and white, the chart must still be interpretable.

## 3. Modern Contrast (APCA)

While WCAG 2.2 conformance uses the static WCAG 2.x ratio (e.g., 4.5:1), **APCA** (Advanced Perceptual Contrast Algorithm) is a perceptual model under discussion. It is **not a WCAG 2.2 success criterion**: use it as design input, never as the basis for a conformance claim.

- **Why it matters:** APCA considers that white text on black and black on white do not have the same visual impact (irradiation effects).
- **Practical Application:** Use APCA to review readability of very thin fonts or small sizes, where the 4.5:1 ratio might be misleading, and keep the WCAG 2.x ratio as the conformance check.
- **Conformance:** A conformance claim cites the WCAG 2.2 contrast ratios (SC 1.4.3, 1.4.6, 1.4.11); APCA never replaces them.
- **Tip:** Aim for **Lc (Lightness Contrast) >= 60** for body text.

## 4. Semantic Redundancy Strategies

- **Color + Icon:** Every error or success message must be accompanied by a universal icon (Checkmark, Warning, Info).
- **Direct Labels:** In pie or bar charts, place the label directly on or next to the element, avoiding distant legends.

## 5. Verification Protocol (QA)

1. **Grayscale Test:** Turn off screen colors. Can you still understand the hierarchy?
2. **Simulator Check:** Use tools like **Color Oracle** or browser simulators for:
   - **Protanopia/Deuteranopia:** (Red/green deficiency - most common)
   - **Tritanopia:** (Blue/yellow deficiency - rare)
3. **Luminance Check:** Ensure significant L difference (in OKLCH) between background and text.
