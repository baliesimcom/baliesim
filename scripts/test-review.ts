/**
 * Test Review Submission
 * Run: npx tsx scripts/test-review.ts
 */

async function testReview() {
    console.log("╔══════════════════════════════════════════════════╗");
    console.log("║  Test Review Submission                     ║");
    console.log("╚══════════════════════════════════════════════════╝");

    const testReview = {
        name: "Test User",
        nationality: "Indonesian",
        rating: 5,
        text: "Test review - Testing the review functionality with Supabase!"
    };

    console.log("\n📝 Submitting review...");
    console.log(`   Name: ${testReview.name}`);
    console.log(`   Nationality: ${testReview.nationality}`);
    console.log(`   Rating: ${testReview.rating} stars`);
    console.log(`   Text: ${testReview.text}`);

    try {
        const response = await fetch("http://localhost:3000/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(testReview)
        });
        const data = await response.json();

        if (response.ok) {
            console.log("\n✅ Review submitted successfully!");
            console.log(`   Message: ${data.message}`);
            console.log(`   Displayed: ${data.displayed}`);
            if (data.review) {
                console.log(`   Review ID: ${data.review.id}`);
            }
        } else {
            console.log("\n❌ Review submission failed!");
            console.log(`   Error: ${data.error}`);
        }
    } catch (error) {
        console.log("\n❌ Request failed!");
        console.log(`   Error: ${error}`);
    }
}

testReview();
