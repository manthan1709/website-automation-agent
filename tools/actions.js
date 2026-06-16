async function clickOnScreen(page, x, y) {
    await page.mouse.click(x, y);
}

async function doubleClick(page, x, y) {
    await page.mouse.dblclick(x, y);
}

async function sendKeys(page, selector, text) {
    await page.fill(selector, text);
}

async function scroll(page, amount = 500) {
    await page.mouse.wheel(0, amount);
}

module.exports = {
    clickOnScreen,
    doubleClick,
    sendKeys,
    scroll
};