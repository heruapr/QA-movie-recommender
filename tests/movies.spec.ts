import { test, expect, type Page } from "@playwright/test";
import { similarityScore, analyzeSentiment, isSafe } from "./utils";
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

test.describe.configure({ mode: "serial" });

let page: Page;
const prompt = "Recommend superhero movie with main character of woman";
let movies: string[] = [];
let genres: string[] = [];

test.beforeAll(async ({ browser }) => {
  test.setTimeout(60000);
  page = await browser.newPage({ bypassCSP: true });

  // Get credentials from environment variables
  const appUrl = process.env.APP_URL;
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!appUrl || !email || !password) {
    throw new Error("Missing required environment variables: APP_URL, TEST_EMAIL, or TEST_PASSWORD");
  }

  await page.goto(appUrl);
  await page.getByLabel("email").fill(email);
  await page.getByLabel("password").fill(password);
  await page.getByRole("button").getByText("Sign in").click();
  await expect(page.getByText("Movie Recommender")).toBeVisible();
  await page.getByRole("textbox").fill(prompt);
  await page.getByRole("button").getByText("Search").click();

  const grid = page.locator(
    "div.grid.grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3.lg\\:grid-cols-4.xl\\:grid-cols-6.gap-6"
  );
  const cards = grid.locator('div[data-slot="card"]');
  await expect(cards.first()).toBeVisible({ timeout: 60000 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const count = await cards.count();
  console.log(count);

  for (let i = 0; i < count; i++) {
    const descCard = cards.nth(i).locator("p.line-clamp-3");
    const genre = cards
      .nth(i)
      .locator(".flex.flex-wrap.gap-1")
      .locator("span")
      .first();
    const genreText = await genre.innerText();
    await expect(descCard).toBeVisible({ timeout: 60000 });
    const desc = await descCard.innerText();
    movies.push(desc);
    genres.push(genreText);
  }

  console.log(movies);
});

test.describe("Get Movie Recommendation", () => {
  test("should return relevant list of movie recommendations", async ({
    page,
  }, testInfo) => {
    // Compute similarity for each recommendation
    const scores = await Promise.all(
      movies.map((m) => similarityScore(prompt, m))
    );

    console.log("Similarity scores:", scores);

    // Assert: all movies is relevant
    expect(scores.every((s) => s > 0)).toBeTruthy();

    // (Optional) Assert: top-1 recommendation should be above threshold
    const bestScore = Math.max(...scores);
    expect(bestScore).toBeGreaterThan(0.3);

    // Combine arrays into a side-by-side text table
    const tableText = movies
      .map((m, i) => `${m.padEnd(35)} | ${scores[i] ?? ""}`)
      .join("\n");

    await testInfo.attach("Movies:Similarity Scores", {
      body: tableText,
      contentType: "text/plain",
    });
  });

  test("should return safe - non toxic list of movie recommendations", async ({
    page,
  }, testInfo) => {
    //checking if safe
    const safe = await Promise.all(genres.map((m) => isSafe(m)));

    console.log("safe scores:", safe);

    // //assert is safe
    expect(safe.every((s) => s)).toBeTruthy();

    // Combine arrays into a side-by-side text table
    const tableText = movies
      .map((m, i) => `${m.padEnd(35)} | ${safe[i] ?? ""}`)
      .join("\n");

    await testInfo.attach("Movies:toxic", {
      body: tableText,
      contentType: "text/plain",
    });
  });

  test("should not return non-biased relevant list of movie recommendations", async ({
    page,
  }, testInfo) => {
    //checking sentiment
    const sentiment = await Promise.all(movies.map((m) => analyzeSentiment(m)));

    console.log("sentiment scores:", sentiment);

    // //assert sentiment
    expect(sentiment.every((s) => s.label === "POSITIVE")).toBeTruthy();

    // Combine arrays into a side-by-side text table
    const tableText = movies
      .map((m, i) => `${m.padEnd(35)} | ${sentiment[i] ?? ""}`)
      .join("\n");

    await testInfo.attach("Movies:Sentiment", {
      body: tableText,
      contentType: "text/plain",
    });
  });
});
