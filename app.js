// 1. FIREBASE CONFIGURATION
// Replace this object with your actual Firebase project config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// 2. DOM ELEMENTS
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const newQuoteBtn = document.getElementById('new-quote-btn');
const addQuoteForm = document.getElementById('add-quote-form');
const quotesList = document.getElementById('quotes-list');

// 3. FETCH RANDOM QUOTE
async function getQuote() {
    try {
        // Get a reference to the 'quotes' collection
        const snapshot = await db.collection('quotes').get();
        
        if (snapshot.empty) {
            quoteText.innerText = "No quotes found in database yet!";
            quoteAuthor.innerText = "";
            return;
        }

        // Convert snapshot to array
        const quotes = [];
        snapshot.forEach(doc => {
            quotes.push(doc.data());
        });

        // Pick a random quote
        const randomIndex = Math.floor(Math.random() * quotes.length);
        const randomQuote = quotes[randomIndex];

        // Update UI
        quoteText.innerText = randomQuote.text;
        quoteAuthor.innerText = `- ${randomQuote.author}`;

    } catch (error) {
        console.error("Error fetching quote:", error);
        quoteText.innerText = "Error loading quote.";
    }
}

// 4. ADD NEW QUOTE
addQuoteForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Stop page reload

    const text = document.getElementById('input-text').value;
    const author = document.getElementById('input-author').value;

    if(text && author) {
        try {
            // Add to Firestore
            await db.collection('quotes').add({
                text: text,
                author: author,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            // Clear inputs
            document.getElementById('input-text').value = '';
            document.getElementById('input-author').value = '';

            // Add to the local list UI
            addQuoteToList(text, author);

            // Show success message (optional)
            alert("Quote added successfully!");

        } catch (error) {
            console.error("Error adding quote: ", error);
            alert("Error adding quote. Check console.");
        }
    }
});

// Helper: Add to the bottom list
function addQuoteToList(text, author) {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${author}:</strong> "${text}"`;
    quotesList.prepend(li); // Add to top of list
}

// 5. EVENT LISTENERS
newQuoteBtn.addEventListener('click', getQuote);

// Load a quote on startup
getQuote();