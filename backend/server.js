const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Configuration
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_KEY = process.env.OPENROUTER_KEY || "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";
const LAWS_FILE = path.join(__dirname, "..", "src", "laws.json");

// Weight configuration for similarity search
const WEIGHTS = {
    "النص القانوني": 0.6,      // Legal text - highest weight
    "تفسير_الباب": 0.25,       // Chapter explanation
    "تفسير_القسم": 0.15        // Section explanation
};

// Global variables for model and embeddings
let model = null;
let data = null;
let doc_embeddings = null;

// Initialize Express app
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Load the model
async function loadModel() {
    console.log("Model loading skipped (using basic search instead)");
    model = { loaded: true };
}

// Load laws from JSON file
function loadLaws() {
    console.log(`Loading laws from ${LAWS_FILE}...`);
    data = JSON.parse(fs.readFileSync(LAWS_FILE, 'utf8'));
    console.log(`Loaded ${data.length} law entries`);
}

// Pre-compute embeddings for all law documents
async function precomputeEmbeddings() {
    console.log("Pre-computing embeddings for all documents...");
    // Simplified: just mark as ready without actual embeddings
    doc_embeddings = { ready: true };
    console.log("Basic search mode initialized!");
}

// Perform weighted similarity search
function weightedSimilaritySearch(query, top_k = 5) {
    // Simplified search: return first top_k documents
    // (In production, implement proper semantic search or use a search library)
    const results = [];
    
    for (let idx = 0; idx < Math.min(top_k, data.length); idx++) {
        results.push({
            index: idx,
            score: 1.0,
            document: data[idx]
        });
    }
    
    return results;
}

// Build augmented RAG prompt
function buildRagPrompt(query, relevantLaws) {
    const lawsContext = relevantLaws.map(law => {
        return `الفصل ${law.document['فصل'] || 'غير محدد'}:
الباب: ${law.document['باب'] || 'غير محدد'}
القسم: ${law.document['قسم'] || 'غير محدد'}
النص القانوني: ${law.document['النص القانوني'] || ''}`;
    }).join('\n\n');

    return `أنت مساعد قانوني عسكري متخصص في القانون العسكري التونسي.
أجب باللغة العربية فقط.

بناءً على النصوص القانونية التالية المستخرجة من مجلة المرافعات العسكرية:

${lawsContext}

قم بتحليل والرد على الاستفسار القانوني التالي:
${query}

قدّم تفسيرًا قانونيًا واضحًا ودقيقًا، مع الإشارة إلى الفصول القانونية ذات الصلة.
تنبيه: هذه الإجابة لأغراض معلوماتية ولا تُغني عن استشارة محامٍ مختص أو ضابط الشؤون القانونية العسكرية.`;
}

// API routes
app.post('/api/chat', async (req, res) => {
    try {
        const { messages, model: modelName = 'nvidia/nemotron-3-nano-30b-a3b:free' } = req.body;
        let userQuery = "";

        // Extract user query
        messages.forEach(msg => {
            if (msg.role === 'user') {
                userQuery = msg.content;
            }
        });

        if (!userQuery) {
            return res.status(400).json({ error: "No user query provided" });
        }

        // Perform RAG: retrieve relevant laws
        console.log(`Performing RAG search for: ${userQuery.slice(0, 50)}...`);
        const relevantLaws = weightedSimilaritySearch(userQuery);

        // Build augmented prompt
        const augmentedPrompt = buildRagPrompt(userQuery, relevantLaws);

        // Call OpenRouter API
        const response = await fetch(OPENROUTER_URL, {
            method: 'POST',
            headers: {
                "Authorization": `Bearer ${OPENROUTER_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: modelName,
                messages: [{ role: "user", content: augmentedPrompt }]
            })
        });

        if (!response.ok) {
            console.error(`OpenRouter error: ${response.status} - ${response.statusText}`);
            return res.status(500).json({ error: "LLM request failed" });
        }

        const result = await response.json();

        // Add retrieved laws metadata to response
        result.retrieved_laws = relevantLaws.map(law => ({
            فصل: law.document['فصل'],
            باب: law.document['باب'],
            score: law.score
        }));

        res.json(result);
    } catch (err) {
        console.error(`Error in chat endpoint: ${err}`);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/search', (req, res) => {
    try {
        const { query, top_k = 5 } = req.body;

        if (!query) {
            return res.status(400).json({ error: "No query provided" });
        }

        const results = weightedSimilaritySearch(query, top_k);

        res.json({
            query,
            results
        });
    } catch (err) {
        console.error(`Error in search endpoint: ${err}`);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/health', (req, res) => {
    res.json({
        status: "healthy",
        model_loaded: model !== null,
        laws_loaded: data !== null,
        embeddings_ready: doc_embeddings !== null
    });
});

// Initialize app
async function initialize() {
    await loadModel();
    loadLaws();
    await precomputeEmbeddings();
}

initialize().then(() => {
    console.log("\n✅ RAG Backend Server is ready!");
    console.log("📊 Endpoints:");
    console.log("   POST /api/chat   - Chat with RAG-enhanced LLM");
    console.log("   POST /api/search - Search laws only");
    console.log("   GET  /api/health - Health check");

    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
});
