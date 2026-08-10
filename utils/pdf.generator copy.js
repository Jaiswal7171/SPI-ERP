const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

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

            const footerImage = fs.readFileSync(
                path.join(
                    process.cwd(),
                    "public/assets/images/invoiceHeaders/footer.jpeg"
                )
            ).toString("base64");

            return await page.pdf({
                format: "A4",
                printBackground: true,
                displayHeaderFooter: true,
                preferCSSPageSize: true,

                headerTemplate: `<div></div>`,

                footerTemplate: `
<div style="
    position:relative;
    width:100%;
    height:25mm;
    margin:0;
    padding:0;
    box-sizing:border-box;
    -webkit-print-color-adjust:exact;
">
    <img
        src="data:image/jpeg;base64,${footerImage}"
        style="
            position:absolute;
            bottom:0;
            left:0;
            width:100%;
            height:15mm;
            display:block;
            object-fit:cover;
            margin:0;
            padding:0;
        "
    />
</div>
`,
                margin: {
                    top: "0mm",
                    right: "0mm",
                    left: "0mm",
                    bottom: "22mm"
                }
            });

        } finally {
            await browser.close();
        }
    }
}

module.exports = PDFGenerator;