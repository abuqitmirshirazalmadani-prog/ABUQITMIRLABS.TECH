const fs = require('fs');
const serverPath = 'server.ts';
let code = fs.readFileSync(serverPath, 'utf8');

const targetStr = `      const isPrivateRoute = isPrivateNoIndexRoute(cleanPath);
      if (isPrivateRoute) {
        let shell = getProdShellHtml();
        shell = shell.replace(/<div id="ssr-home-fallback"[\s\S]*?<\/main>\s*<\/div>/gi, "");
        let adminTpl = replaceRootElement(shell, "");
        adminTpl = adminTpl
          .replace(/<link\b[^>]*rel=["']canonical["'][^>]*\/?>/gi, "")
          .replace(/<meta\b[^>]*name=["']robots["'][^>]*\/?>/gi, "")
          .replace("</head>", '  <meta name="robots" content="noindex, nofollow" />\n</head>');
        return res
          .status(200)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
            "Cache-Control": "no-store, no-cache, must-revalidate, private",
          })
          .end(adminTpl);
      }`;

const replacementStr = `      const isPrivateRoute = isPrivateNoIndexRoute(cleanPath);
      if (isPrivateRoute) {
        const rendered = await renderReactAppRouteProd(cleanPath, prodShellHtml);
        let adminTpl = rendered ? rendered.html : prodShellHtml;
        adminTpl = adminTpl
          .replace(/<link\b[^>]*rel=["']canonical["'][^>]*\/?>/gi, "")
          .replace(/<meta\b[^>]*name=["']robots["'][^>]*\/?>/gi, "")
          .replace("</head>", '  <meta name="robots" content="noindex, nofollow" />\n</head>');
        return res
          .status(200)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
            "Cache-Control": "no-store, no-cache, must-revalidate, private",
          })
          .end(adminTpl);
      }`;

if (code.includes(targetStr)) {
  code = code.replace(targetStr, replacementStr);
  fs.writeFileSync(serverPath, code);
  console.log('Successfully patched server.ts via patch-server.cjs');
} else {
  console.error('Target string not found in server.ts');
  process.exit(1);
}
