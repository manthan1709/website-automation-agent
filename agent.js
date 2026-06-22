require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const { openBrowser } = require("./tools/browser");
const { navigateToUrl } = require("./tools/navigation");
const { takeScreenshot } = require("./tools/screenshot");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function getFormElements(page) {
    return await page.evaluate(() => {
        const elements = [];

        document
            .querySelectorAll("input, textarea")
            .forEach((el, index) => {

                const type = (
                    el.getAttribute("type") || "text"
                ).toLowerCase();

                // Ignore radio, checkbox, hidden, submit, etc.
                if (
                    [
                        "radio",
                        "checkbox",
                        "hidden",
                        "submit",
                        "button"
                    ].includes(type)
                ) {
                    return;
                }

                const label =
                    document.querySelector(
                        `label[for="${el.id}"]`
                    )?.innerText || "";

                elements.push({
                    index: elements.length,
                    tag: el.tagName.toLowerCase(),
                    type,
                    id: el.id || "",
                    name: el.name || "",
                    placeholder:
                        el.placeholder || "",
                    label,
                });
            });

        return elements;
    });
}

async function askGemini(elements) {
    const prompt = `
Goal:
Identify the primary text input field and the primary description textarea in the visible form.

Analyze:
- labels
- placeholders
- field names
- surrounding context

Ignore:
- radio buttons
- checkboxes
- hidden fields
- submit buttons

Return ONLY valid JSON in this format:

{
  "nameFieldIndex": number,
  "descriptionFieldIndex": number
}

Available elements:

${JSON.stringify(elements, null, 2)}

Return ONLY valid JSON.

Example:

{
  "nameFieldIndex": 0,
  "descriptionFieldIndex": 1
}
`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
    });

    const text = response.text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    return JSON.parse(text);
}

async function runAgent() {
    const { browser, page } = await openBrowser();

    try {
        console.log("Starting LLM Agent...");

        await navigateToUrl(
            page,
            "https://ui.shadcn.com/docs/forms/react-hook-form"
        );

        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(3000);

        await takeScreenshot(page, "before-fill.png");

        console.log("Extracting form elements...");

        const elements = await getFormElements(page);

        console.log("Sending page information to Gemini...");

        const decision = await askGemini(elements);

        console.log("Gemini Decision:", decision);

        const fields = page.locator("input, textarea");

        const nameField = fields.nth(
            decision.nameFieldIndex
        );

        const descriptionField = fields.nth(
            decision.descriptionFieldIndex
        );

        await nameField.fill(
            "Website Automation Agent"
        );

        await descriptionField.fill(
            "This form was completed automatically using an LLM-powered automation agent."
        );

        console.log("Fields filled");

        await takeScreenshot(page, "after-fill.png");

        const submitButton = page.getByRole("button", {
            name: /submit/i,
        });

        await submitButton.click();

        console.log("Submit clicked");

        await page.waitForTimeout(3000);

        await takeScreenshot(page, "after-submit.png");

        console.log(
            "Automation completed successfully"
        );
    } catch (error) {
        console.error(error);
    }

    // await browser.close();
}

runAgent();