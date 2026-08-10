const puppeteer = require("puppeteer");

class PDFGenerator {

    static async generate(html) {

        const browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
            ],
        });

        try {

            const page = await browser.newPage();

            await page.setViewport({
                width: 1240,
                height: 1754,
            });

            await page.setContent(html, {
                waitUntil: "networkidle0",
            });

            await page.emulateMediaType("print");

            await page.evaluate(async () => {
                const images = Array.from(document.images);

                await Promise.all(
                    images.map(img => {
                        if (img.complete) return;

                        return new Promise(resolve => {
                            img.onload = img.onerror = resolve;
                        });
                    })
                );
            });

            return await page.pdf({
                format: "A4",
                printBackground: true,
                preferCSSPageSize: true,

                margin: {
                    top: "0mm",
                    right: "0mm",
                    left: "0mm",
                    bottom: "0mm"
                }
            });

        } finally {
            await browser.close();
        }
    }
}

module.exports = PDFGenerator;