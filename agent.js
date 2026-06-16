const { openBrowser } = require('./tools/browser');
const { navigateToUrl } = require('./tools/navigation');
const { takeScreenshot } = require('./tools/screenshot');

async function runAgent() {
    const { browser, page } = await openBrowser();

    try {
        console.log("Starting Automation Agent...");

        await navigateToUrl(
            page,
            "https://ui.shadcn.com/docs/forms/react-hook-form"
        );

        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(3000);

        await takeScreenshot(page, "before-fill.png");

        console.log("Finding form...");

        // Bug Title field
        await page.locator('input').first().fill(
            "Website Automation Agent"
        );

        // Description field
        await page.locator(
            'textarea[name="description"]'
        ).fill(
            "This form was completed automatically using Playwright."
        );

        console.log("Fields filled");

        await takeScreenshot(page, "after-fill.png");

        // Submit button
        const submitButton = page.getByRole(
            'button',
            { name: 'Submit' }
        );

        await submitButton.waitFor({
            state: 'visible'
        });

        await submitButton.click();

        console.log("Submit clicked");

        await page.waitForTimeout(3000);

        await takeScreenshot(page, "after-submit.png");

        console.log("Automation completed successfully");

    } catch (error) {
        console.error("Automation Failed");
        console.error(error);
    }

    // Keep browser open for viva
    // await browser.close();
}

runAgent();