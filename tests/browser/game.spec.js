import { test, expect } from "@playwright/test";
test("controls, live algorithms, mobile layout and rendering cadence", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:5197");
  await expect(
    page.getByRole("heading", { name: "Outsmart the algorithms." }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/desktop-ready.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Auto-pilot", exact: true }).click();
  await expect(page.locator("#game-status")).toHaveText("Simulation live");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.locator("#game-status")).toHaveText("Paused");
  const frozen = await page.locator("#timer").textContent();
  await page.waitForTimeout(400);
  expect(await page.locator("#timer").textContent()).toBe(frozen);
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await page.locator("#depth").fill("8");
  await expect(page.locator("#depth-value")).toHaveText("8");
  await page.getByLabel("Simulation speed").selectOption("0.25");
  await page.getByLabel("Enable Blinky").uncheck();
  await expect(page.locator("#mode-0")).toHaveText("disabled");
  await page.getByLabel("Enable Blinky").check();
  await page.getByLabel("Show AI").uncheck();
  await expect(page.locator("#comparison")).toContainText("Enable Show AI");
  await page.getByLabel("Show AI").check();
  await page.getByLabel("Simulation speed").selectOption("1");
  for (const box of await page.locator('[data-overlay="explored"]').all())
    await box.check();
  await page.waitForTimeout(8000);
  await expect(page.locator("#fuzzy-view")).toContainText("Aggression");
  await expect(page.locator("#minimax-view")).toContainText("without αβ", {
    timeout: 35000,
  });
  const cadence = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const deltas = [];
        let last = performance.now();
        function frame(t) {
          deltas.push(t - last);
          last = t;
          if (deltas.length === 180)
            resolve({
              fps: 1000 / (deltas.reduce((a, b) => a + b) / deltas.length),
              p95: deltas.sort((a, b) => a - b)[170],
            });
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }),
  );
  console.log("All overlays, depth 8 frame cadence:", cadence);
  expect(cadence.fps).toBeGreaterThan(50);
  await page.screenshot({
    path: "test-results/desktop-live.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Move up", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("keyboard control, full auto-pilot run, results and restart", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("http://localhost:5197");
  await page.getByRole("button", { name: "Start game →", exact: true }).click();
  await page.keyboard.press("ArrowLeft");
  await page.clock.runFor(1000);
  await expect(page.locator("#score")).not.toHaveText("00000");
  await page.keyboard.press("Space");
  await expect(page.locator("#game-status")).toHaveText("Paused");
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await expect(page.locator("#maze")).toBeFocused();
  for (const name of ["Blinky", "Pinky", "Inky", "Clyde"])
    await page.getByLabel(`Enable ${name}`).uncheck();
  await page.getByRole("button", { name: "Auto-pilot", exact: true }).click();
  await page.clock.runFor(90000);
  await expect(
    page.getByRole("heading", { name: "Maze mastered." }),
  ).toBeVisible();
  await expect(page.locator(".results")).toContainText("215 pellets");
  await expect(page.locator(".results tbody tr")).toHaveCount(4);
  await page.screenshot({ path: "test-results/results.png", fullPage: true });
  await page.getByRole("button", { name: "Play again", exact: false }).click();
  await expect(page.locator("#game-status")).toHaveText("Simulation live");
  await expect(page.locator("#score")).toHaveText("00000");
});
