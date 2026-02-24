const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: ".env.local" });

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "");

async function listModels() {
    try {
        // There isn't a direct listModels in the standard SDK easily accessible without an API call that might fail if not authenticated
        // But we can try a few standard ones and see which ones throw "unsupported model" vs "unauthorized"
        const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro", "gemini-1.5-flash-latest"];
        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                // Try a very small generation to see if it works
                const result = await model.generateContent("test");
                console.log(`Model ${m}: SUCCESS`);
            } catch (e) {
                console.log(`Model ${m}: FAILED - ${e.message}`);
            }
        }
    } catch (err) {
        console.error(err);
    }
}

listModels();
