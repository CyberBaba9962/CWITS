# Odoo deployment notes

इस package का standalone frontend (`index.html`) पहले local preview के लिए है। Odoo addon folder `odoo_addons/cwits_website` एक starter integration है; इसमें standalone frontend के सभी sections और interactions अभी port नहीं किए गए हैं।

## Hosting पहचानें
- Odoo Online (yourcompany.odoo.com): custom Python addons install नहीं होते। Website Builder से site बनाएं और अलग backend को secure API के जरिए integrate करें।
- Odoo.sh: GitHub repository में addon रखें, branch build करें, Apps list update करके addon install करें।
- Self-hosted: addon को configured addons path में रखें, Odoo restart करें, Apps list update करें।

## आवश्यक जाँच
1. Odoo version और hosting type confirm करें।
2. Addon manifest compatibility verify करें।
3. Test/staging database पर install करें।
4. SMTP और domain/HTTPS configure करें।
5. Public release से पहले security review करें।

Odoo credentials, passwords, OTP या API secrets किसी को साझा न करें।
