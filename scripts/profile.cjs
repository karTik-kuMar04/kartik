// Requires Playwright in the local test environment and a running production build.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function profile(browser, width, height) {
    const touch = width < 600;
    const page = await browser.newPage({
        viewport: { width, height }, isMobile: touch, hasTouch: touch, deviceScaleFactor: touch ? 2 : 1
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
        if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3148/");
    await page.waitForSelector("[data-render=live]");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
    const startup = await page.evaluate(() => {
        const resources = performance.getEntriesByType("resource");
        const bytes = entries => entries.reduce((total, entry) => total + entry.transferSize, 0);
        return {
            js: bytes(resources.filter(entry => entry.name.endsWith(".js"))),
            total: bytes(resources) + bytes(performance.getEntriesByType("navigation")),
            audio: resources.some(entry => entry.name.includes("/audio/"))
        };
    });
    console.log(width, startup);
    assert.equal(startup.audio, false);
    assert.ok(startup.js > 0 && startup.js <= 220000 && startup.total <= 1000000);
    for (let run = 1; run <= 3; run++) {
        await page.evaluate(() => window.scrollTo(0, .8 * (document.documentElement.scrollHeight - innerHeight)));
        const contact = page.getByRole("button", { name: "Contact", exact: true });
        await contact.waitFor();
        await page.waitForTimeout(500);
        await page.evaluate(() => {
            window.framesMeasured = [];
            let last;
            function sample(time) {
                if (last) window.framesMeasured.push(time - last);
                last = time;
                if (time - start < 1600) requestAnimationFrame(sample);
            }
            const start = performance.now();
            requestAnimationFrame(sample);
        });
        if (touch) await contact.tap();
        else await contact.click();
        await page.waitForTimeout(1900);
        await page.waitForSelector("[data-closing=true]");
        const frames = await page.evaluate(() => window.framesMeasured);
        frames.sort((a,b) => a-b);
        const percentile = q => Number(frames[Math.ceil(frames.length * q) - 1].toFixed(1));
        console.log(width, run, { frames: frames.length, median: percentile(.5), p95: percentile(.95), max: percentile(1) });
    }
    await page.getByRole("button", { name: "Replay experience" }).click();
    await page.waitForTimeout(950);
    for (const [stop, selector, property] of [[2, "#tools-title", "--plan"], [4, "#play-title", "--table"]]) {
        await page.evaluate(position => scrollTo(0, position * (document.documentElement.scrollHeight-innerHeight)/5), stop);
        await page.waitForFunction(([selector, property]) => {
            const scene = document.querySelector(selector)?.closest("section");
            return scene && !scene.inert && scene.style.getPropertyValue(property) === "1";
        }, [selector, property], { timeout: 3000 });
    }
    await page.close();
    assert.deepEqual(errors, []);
}

async function main() {
    const browser = await chromium.launch({ channel: "chrome", headless: true,
        args: process.platform === "darwin" ? ["--use-angle=metal"] : []
    });
    try {
        await profile(browser, 1440, 900);
        await profile(browser, 390, 844);
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
