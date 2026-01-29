const https = require('https');

/**
 * Translates text to English using a public translation endpoint.
 * @param {string} text - The input text in any language.
 * @returns {Promise<string>} - The translated English text.
 */
async function translateToEnglish(text) {
    if (!text || text.trim().length < 2) return text;

    // Check if it's already mostly English characters (optional optimization)
    if (/^[a-zA-Z0-9\s.,!?]+$/.test(text)) return text;

    return new Promise((resolve) => {
        // Using a free Google Translate endpoint (gtx)
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;

        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    // The translation is in the first element of the first array
                    const translatedText = jsonData[0].map(item => item[0]).join(' ');
                    console.log(`Translation: "${text}" -> "${translatedText}"`);
                    resolve(translatedText);
                } catch (e) {
                    console.error("Translation parse error:", e);
                    resolve(text); // Fallback to original text on error
                }
            });
        }).on('error', (err) => {
            console.error("Translation request error:", err);
            resolve(text);
        });
    });
}

async function translateToKannada(text) {
    if (!text || text.trim().length < 2) return text;

    return new Promise((resolve) => {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=kn&dt=t&q=${encodeURIComponent(text)}`;

        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    const translatedText = jsonData[0].map(item => item[0]).join(' ');
                    resolve(translatedText);
                } catch (e) {
                    resolve(text);
                }
            });
        }).on('error', (err) => {
            resolve(text);
        });
    });
}

async function translateText(text, targetLang) {
    if (!text || text.trim().length < 2) return text;
    // Map internal codes to Google Translate codes
    const langMap = { 'en': 'en', 'kn': 'kn', 'hi': 'hi', 'tulu': 'kn', 'konkani': 'hi' }; // Fallbacks for Tulu/Konkani
    const target = langMap[targetLang] || 'en';

    if (target === 'en' && /^[a-zA-Z0-9\s.,!?]+$/.test(text)) return text;

    return new Promise((resolve) => {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;

        const options = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        };

        https.get(url, options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    const translatedText = jsonData[0].map(item => item[0]).join(' ');
                    resolve(translatedText);
                } catch (e) {
                    console.error("Translate API Parse Error:", e);
                    resolve(text);
                }
            });
        }).on('error', (err) => {
            console.error("Translate Network Error:", err);
            resolve(text);
        });
    });
}

module.exports = { translateToEnglish, translateToKannada, translateText };
