// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    deleteDoc, 
    doc, 
    updateDoc, 
    increment,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// --- REPLACE WITH YOUR FIREBASE CONFIG ---
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore();

// Select DOM elements
const quoteInput = document.getElementById('quoteInput');
const authorInput = document.getElementById('authorInput');
const submitBtn = document.getElementById('submit-btn');
const quotesList = document.getElementById('quotes-list');

// 1. Add Quote Function
submitBtn.addEventListener('click', async () => {
    const quote = quoteInput.value.trim();
    const author = authorInput.value.trim();

    if (quote === "" || author === "") {
        alert("Please fill in both fields");
        return;
    }

    try {
        await addDoc(collection(db, "quotes"), {
            text: quote,
            author: author,
            likes: 0,
            createdAt: new Date()
        });
        
        // Clear inputs
        quoteInput.value = "";
        authorInput.value = "";
    } catch (e) {
        console.error("Error adding document: ", e);
        alert("Error adding quote");
    }
});

// 2. Fetch & Display Quotes (Real-time)
const q = query(collection(db, "quotes"), orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
    quotesList.innerHTML = ""; // Clear current list
    
    snapshot.forEach((doc) => {
        const data = doc.data();
        const quoteCard = document.createElement('div');
        quoteCard.classList.add('quote-card');
        
        quoteCard.innerHTML = `
            <div class="quote-text">"${data.text}"</div>
            <span class="quote-author">- ${data.author}</span>
            <div class="card-actions">
                <button class="action-btn like-btn" onclick="likeQuote('${doc.id}', ${data.likes})">
                    <i class="fas fa-heart"></i> ${data.likes}
                </button>
                <button class="action-btn delete" onclick="deleteQuote('${doc.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        quotesList.appendChild(quoteCard);
    });
});

// 3. Delete Quote Function
window.deleteQuote = async (id) => {
    if(confirm("Are you sure you want to delete this quote?")) {
        await deleteDoc(doc(db, "quotes", id));
    }
};

// 4. Like Quote Function
window.likeQuote = async (id, currentLikes) => {
    const quoteRef = doc(db, "quotes", id);
    await updateDoc(quoteRef, {
        likes: increment(1)
    });
};