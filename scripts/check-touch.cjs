// Use the same local Chrome and Playwright setup as scripts/profile.cjs.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3148/";
const output = process.env.CAPTURE_DIR;

async function check(browser, width, height) {
    const page = await browser.newPage({
        viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 3
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(url);
    await page.waitForSelector("[data-render=live]");
    await page.evaluate(() => document.fonts.ready);
    const capture = async name => {
        if (output) await page.screenshot({ path: output + "/" + width + "-" + name + ".jpg", scale: "css", quality: 93 });
    };
    const move = async progress => {
        await page.evaluate(value => scrollTo(0, value * (document.documentElement.scrollHeight-innerHeight)/5), progress);
        await page.waitForTimeout(580);
    };
    await move(0);
    await capture("cover");
    await move(2.5);
    await capture("stamp");
    const stops = ["name", "inside-title", "tools-title", "work-title", "play-title", "contact-title"];
    for (const [start, end] of [[1,2], [2,3], [3,4], [4,5], [4,3], [3,2], [2,1], [1,0]]) {
        await move(start);
        const forward = end > start;
        for (let i = 0; i <= 10; i++) {
            const fraction = (forward ? .82 : .18) + (forward ? -1 : 1) * i * (end === 0 ? .072 : .042);
            await session.send("Input.dispatchTouchEvent", {
                type: i ? "touchMove" : "touchStart",
                touchPoints: [{ x: 42, y: height*fraction }]
            });
            await page.waitForTimeout(26);
        }
        // Stop the finger before lifting so the test exercises a partial, slow swipe.
        await page.waitForTimeout(250);
        await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForTimeout(900);
        const heading = page.locator("#" + stops[end]);
        const readable = await heading.evaluate(node => {
            const bounds = node.getBoundingClientRect();
            if (node.closest("[inert]") || bounds.top < 0 || bounds.bottom > innerHeight) return false;
            for (let el = node; el; el = el.parentElement) {
                const style = getComputedStyle(el);
                if (style.visibility !== "visible" || Number(style.opacity) < .98) return false;
            }
            return bounds.width > 0 && bounds.height > 0;
        });
        assert.ok(readable, width + "px swipe " + start + " → " + end);
        if (end === 3 && forward) await capture("work");
    }
    assert.deepEqual(errors, []);
    console.log(width, height, "eight touch landings passed");
    await page.close();
}

async function main() {
    const browser = await chromium.launch({ channel: "chrome" });
    try {
        for (const [width,height] of [[320,568],[360,740],[393,852]]) await check(browser, width, height);
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
