async function takeScreenshot(page, filename) {
    await page.screenshot({
        path: filename,
        fullPage: true
    });

    console.log(`Screenshot saved: ${filename}`);
}

module.exports = { takeScreenshot };