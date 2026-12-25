import { fileURLToPath } from "url";

/*
 * The look of every email, following the login pages of the shop.
 * Email programs only understand old-fashioned HTML: tables, styles on each element and common fonts.
 * The banner travels inside the email, so it also shows when the shop runs on a computer without a public address.
 */
const COLORS = { porcelain: "#f1ede1", light: "#faf8f2", obsidian: "#262628", ash: "#4a4843", burgundy: "#800020", line: "#ddd7c8" }
const SERIF = "Newsreader,Georgia,'Times New Roman',serif"
const SANS = "Geist,'Helvetica Neue',Helvetica,Arial,sans-serif"

export const BANNER_CID = "banner@plottwist"

const banner = {
    filename: "plot-twist.jpg",
    path: fileURLToPath(new URL("../assets/email-banner.jpg", import.meta.url)),
    cid: BANNER_CID,
    contentDisposition: "inline"
}

const escape = (text) => String(text).replace(/[&<>"']/g, letter => `&#${letter.charCodeAt(0)};`)

// The last word gets the burgundy italics of the shop headings
const accent = (title) => {
    const words = title.split(" ")
    const last = words.pop()
    return `${escape(words.join(" "))} <em style="color:${COLORS.burgundy}">${escape(last)}</em>`
}

const paragraph = (text) => `<p style="margin:0 0 14px;font-family:${SANS};font-size:15px;line-height:1.65;color:${COLORS.ash}">${escape(text)}</p>`

const buttonHtml = ({ label, link }) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:26px 0 22px"><tr>
<td align="center" bgcolor="${COLORS.obsidian}">
<a href="${escape(link)}" style="display:block;padding:17px 24px;font-family:${SANS};font-size:14px;font-weight:600;color:${COLORS.porcelain};text-decoration:none">${escape(label)}&nbsp;&nbsp;&rarr;</a>
</td></tr></table>
<p style="margin:0;font-family:${SANS};font-size:12px;line-height:1.6;color:${COLORS.ash}">Button not working? Copy this address into your browser:<br>
<a href="${escape(link)}" style="color:${COLORS.ash};word-break:break-all">${escape(link)}</a></p>`

/*
 * title    the headline inside the email
 * preview  the grey text next to the subject in the inbox
 * lines    the paragraphs
 * button   optional: { label, link }
 * note     optional: the small print at the end
 */
export function writeMail({ title, preview, greeting, lines, button, note }) {
    const text = [ greeting, ...lines, button && `${button.label}: ${button.link}`, note, "Plot Twist" ].filter(Boolean).join("\n\n")

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${escape(title)}</title>
<style>@media (max-width:520px){.inner{padding:30px 22px 32px!important}.title{font-size:32px!important}}</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.porcelain}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(preview)}${"&#847;&zwnj;&nbsp;".repeat(60)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${COLORS.porcelain}"><tr><td align="center" style="padding:32px 14px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px">
<tr><td bgcolor="${COLORS.obsidian}" style="line-height:0">
<img src="cid:${BANNER_CID}" width="560" alt="Plot Twist" style="display:block;width:100%;height:auto;border:0;font-family:${SERIF};font-size:30px;line-height:90px;text-align:center;color:${COLORS.porcelain}">
</td></tr>
<tr><td class="inner" bgcolor="${COLORS.light}" style="padding:40px 44px 42px">
<h1 class="title" style="margin:0 0 22px;font-family:${SERIF};font-size:38px;font-weight:400;line-height:1.1;letter-spacing:-0.02em;color:${COLORS.obsidian}">${accent(title)}</h1>
<p style="margin:0 0 8px;font-family:${SANS};font-size:15px;line-height:1.65;color:${COLORS.obsidian}">${escape(greeting)}</p>
${lines.map(paragraph).join("\n")}
${button ? buttonHtml(button) : ""}
${note ? `<p style="margin:26px 0 0;padding:18px 0 0;border-top:1px solid ${COLORS.line};font-family:${SANS};font-size:13px;line-height:1.6;color:${COLORS.ash}">${escape(note)}</p>` : ""}
</td></tr>
<tr><td align="center" style="padding:28px 20px 6px">
<p style="margin:0;font-family:${SERIF};font-size:22px;line-height:1.5;color:${COLORS.obsidian}">Dress against <em>the <span style="background:${COLORS.burgundy};color:${COLORS.porcelain};padding:1px 8px 4px">script.</span></em></p>
<p style="margin:14px 0 0;font-family:${SANS};font-size:12px;color:${COLORS.ash}">&copy; ${new Date().getFullYear()} Plot Twist</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`

    return { text, html, attachments: [ banner ] }
}
