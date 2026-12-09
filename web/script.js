// ==========================================
// TEXT FILE WORD FREQUENCY COUNTER
// JavaScript Frontend
// ==========================================

// Input elements
const textInput = document.getElementById("textInput");
const fileInput = document.getElementById("fileInput");
const analyzeBtn = document.getElementById("analyzeBtn");

// Result elements
const totalWords = document.getElementById("totalWords");
const uniqueWords = document.getElementById("uniqueWords");
const highestFrequency = document.getElementById("highestFrequency");

const mostFrequent = document.getElementById("mostFrequent");
const wordTable = document.getElementById("wordTable");

// Search elements
const searchWord = document.getElementById("searchWord");
const searchBtn = document.getElementById("searchBtn");
const searchResult = document.getElementById("searchResult");

// Store all word frequencies
let allWordFrequencies = {};


// ==========================================
// ANALYZE BUTTON
// ==========================================

analyzeBtn.addEventListener("click", async () => {

    let text = "";

    // --------------------------------------
    // Check if a file has been selected
    // --------------------------------------

    if (fileInput.files.length > 0) {

        const file = fileInput.files[0];

        // Make sure it is a text file
        if (!file.name.toLowerCase().endsWith(".txt")) {
            alert("Please select a .txt file.");
            return;
        }

        text = await file.text();
    }

    // --------------------------------------
    // Otherwise use typed text
    // --------------------------------------

    else {
        text = textInput.value.trim();
    }


    // --------------------------------------
    // Check empty input
    // --------------------------------------

    if (text === "") {

        alert("Please type some text or select a text file.");

        return;
    }


    // --------------------------------------
    // Send text to Rust backend
    // --------------------------------------

    try {

        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "⏳ Analyzing...";


        const response = await fetch(
            "http://127.0.0.1:8000/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    text: text
                })
            }
        );


        // Check server response

        if (!response.ok) {

            throw new Error("Rust server returned an error.");
        }


        // Convert response to JSON

        const result = await response.json();


        // Display results

        displayResults(result);


        alert("Analysis completed successfully! 🎉");


    }

    catch (error) {

        console.error(error);

        alert(
            "Could not connect to Rust.\n\n" +
            "Please make sure the Rust server is running using:\n" +
            "cargo run"
        );

    }

    finally {

        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "🔍 Analyze Text";

    }

});


// ==========================================
// DISPLAY RESULTS
// ==========================================

function displayResults(result) {

    // --------------------------------------
    // Display statistics
    // --------------------------------------

    totalWords.textContent = result.total_words;

    uniqueWords.textContent = result.unique_words;

    highestFrequency.textContent =
        result.highest_frequency;


    // --------------------------------------
    // Display most frequent words
    // --------------------------------------

    displayMostFrequent(
        result.most_frequent_words
    );


    // --------------------------------------
    // Display Top 10
    // --------------------------------------

    displayTopWords(
        result.top_words
    );


    // --------------------------------------
    // Create word frequency data
    // --------------------------------------

    allWordFrequencies = {};


    // Top words from Rust
    result.top_words.forEach(item => {

        allWordFrequencies[item.word] =
            item.frequency;

    });


    // Reset search result

    searchResult.textContent =
        "Enter a word to search.";

}


// ==========================================
// MOST FREQUENT WORDS
// ==========================================

function displayMostFrequent(words) {

    mostFrequent.innerHTML = "";


    // No words

    if (words.length === 0) {

        mostFrequent.textContent =
            "No words found.";

        return;
    }


    // Display each most frequent word

    words.forEach(item => {

        const span =
            document.createElement("span");


        span.textContent =
            `${item.word} : ${item.frequency}`;


        span.style.display = "inline-block";

        span.style.marginRight = "25px";

        span.style.marginBottom = "8px";

        span.style.fontWeight = "bold";


        mostFrequent.appendChild(span);

    });

}


// ==========================================
// TOP 10 WORDS
// ==========================================

function displayTopWords(words) {

    wordTable.innerHTML = "";


    // No data

    if (words.length === 0) {

        wordTable.innerHTML = `
            <tr>
                <td colspan="3">
                    No data available
                </td>
            </tr>
        `;

        return;
    }


    // Create table rows

    words.forEach((item, index) => {

        const row =
            document.createElement("tr");


        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.word}</td>
            <td>${item.frequency}</td>
        `;


        wordTable.appendChild(row);

    });

}


// ==========================================
// FILE SELECTION
// ==========================================

fileInput.addEventListener("change", () => {

    if (fileInput.files.length > 0) {

        const file = fileInput.files[0];

        // Clear typed text when a file is selected

        textInput.value = "";

        console.log(
            "Selected file:",
            file.name
        );

    }

});


// ==========================================
// TEXT INPUT
// ==========================================

textInput.addEventListener("input", () => {

    // If user types text,
    // remove selected file

    if (textInput.value.trim() !== "") {

        fileInput.value = "";

    }

});


// ==========================================
// SEARCH BUTTON
// ==========================================

searchBtn.addEventListener(
    "click",
    searchForWord
);


// ==========================================
// SEARCH USING ENTER KEY
// ==========================================

searchWord.addEventListener(
    "keypress",
    function(event) {

        if (event.key === "Enter") {

            searchForWord();

        }

    }
);


// ==========================================
// SEARCH FUNCTION
// ==========================================

function searchForWord() {

    const word =
        searchWord.value
            .trim()
            .toLowerCase();


    // Empty search

    if (word === "") {

        searchResult.textContent =
            "Please enter a word.";

        return;
    }


    // Check whether analysis was performed

    if (
        totalWords.textContent === "0"
    ) {

        searchResult.textContent =
            "Please analyze the text first.";

        return;
    }


    // Get frequency

    const frequency =
        allWordFrequencies[word] || 0;


    // Display result

    if (frequency > 0) {

        searchResult.textContent =
            `"${word}" appears ${frequency} time(s).`;

    }

    else {

        searchResult.textContent =
            `"${word}" was not found in the Top 10 results.`;

    }

}