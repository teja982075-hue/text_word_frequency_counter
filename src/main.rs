use axum::{
    extract::Json,
    http::Method,
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use tower_http::cors::{Any, CorsLayer};

#[derive(Deserialize)]
struct TextRequest {
    text: String,
}

#[derive(Serialize)]
struct WordFrequency {
    word: String,
    frequency: usize,
}

#[derive(Serialize)]
struct AnalysisResult {
    total_words: usize,
    unique_words: usize,
    highest_frequency: usize,
    most_frequent_words: Vec<WordFrequency>,
    top_words: Vec<WordFrequency>,
}

// Analyze the text using Rust
async fn analyze_text(
    Json(request): Json<TextRequest>,
) -> Json<AnalysisResult> {

    // Create HashMap for word counting
    let mut word_count: HashMap<String, usize> = HashMap::new();

    // Process every word
    for word in request.text.split_whitespace() {

        let clean_word = word
            .to_lowercase()
            .trim_matches(|c: char| !c.is_alphanumeric())
            .to_string();

        if !clean_word.is_empty() {
            *word_count.entry(clean_word).or_insert(0) += 1;
        }
    }

    // Calculate total and unique words
    let total_words: usize = word_count.values().sum();
    let unique_words: usize = word_count.len();

    // Convert HashMap into a vector
    let mut frequencies: Vec<WordFrequency> = word_count
        .into_iter()
        .map(|(word, frequency)| WordFrequency {
            word,
            frequency,
        })
        .collect();

    // Sort by frequency
    // If frequencies are equal, sort alphabetically
    frequencies.sort_by(|a, b| {
        b.frequency
            .cmp(&a.frequency)
            .then_with(|| a.word.cmp(&b.word))
    });

    // Find highest frequency
    let highest_frequency = frequencies
        .first()
        .map(|item| item.frequency)
        .unwrap_or(0);

    // Find all words having the highest frequency
    let most_frequent_words: Vec<WordFrequency> = frequencies
        .iter()
        .filter(|item| item.frequency == highest_frequency)
        .map(|item| WordFrequency {
            word: item.word.clone(),
            frequency: item.frequency,
        })
        .collect();

    // Get Top 10 words
    let top_words: Vec<WordFrequency> = frequencies
        .into_iter()
        .take(10)
        .collect();

    // Return result as JSON
    Json(AnalysisResult {
        total_words,
        unique_words,
        highest_frequency,
        most_frequent_words,
        top_words,
    })
}

// Home route
async fn home() -> &'static str {
    "Rust Word Frequency Counter API is running!"
}

// Start Rust server
#[tokio::main]
async fn main() {

    // Allow the browser to communicate with Rust
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers(Any);

    // Create application routes
    let app = Router::new()
        .route("/", get(home))
        .route("/analyze", post(analyze_text))
        .layer(cors);

    // Rust server address
    let address = "127.0.0.1:8000";

    println!("==============================================");
    println!("       RUST WORD FREQUENCY COUNTER");
    println!("==============================================");
    println!();
    println!("Server running at:");
    println!("http://{}", address);
    println!();
    println!("Keep this terminal running.");
    println!("==============================================");

    // Start server
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .expect("Failed to start server");

    axum::serve(listener, app)
        .await
        .expect("Server error");
}