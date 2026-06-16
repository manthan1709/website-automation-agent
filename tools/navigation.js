async function navigateToUrl(page, url) {
    console.log(`Navigating to ${url}`);

    await page.goto(url, {
        waitUntil: 'networkidle'
    });
}

module.exports = { navigateToUrl };