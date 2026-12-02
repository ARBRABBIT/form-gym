import { test, expect, type Page } from "@playwright/test";
async function selectMemberSection(page: Page, label: string) {
  const aliases: Record<string, string> = {
    "Body & health": "Overview",
    "Nutrition & wellness": "Food",
    "Member journal": "Journal",
    Connections: "Devices",
  };
  const name = aliases[label] || label;
  const nav = page.getByRole("navigation", {
    name: "Member sections",
    exact: true,
  });
  if(name==='Coaching inbox')await nav.getByRole('button',{name:'Feedback',exact:true}).click();
  else if(name==='Assessment'){
    await nav.getByRole('button',{name:'Overview',exact:true}).click();
    await page.getByRole('button',{name:/^(View assessment|Assessment details)$/}).click();
  }else await nav.getByRole('button',{name,exact:true}).click();
}
async function returnToMembers(page: Page) {
  for (
    let step = 0;
    step < 6 && (await page.locator(".member-detail-back").count());
    step++
  ) {
    const previous = await page
      .locator(".member-detail-back")
      .getAttribute("aria-label");
    await page.locator(".member-detail-back").click();
    await expect
      .poll(async () =>
        (await page.locator(".member-detail-back").count())
          ? await page.locator(".member-detail-back").getAttribute("aria-label")
          : "roster",
      )
      .not.toBe(previous);
  }
  await expect(
    page.getByRole("heading", { name: "My members", exact: true }),
  ).toBeVisible();
}

test.use({ viewport: { width: 390, height: 844 } });

test("trainer coaching messages stay separate between sample members", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page
    .getByRole("group", { name: "Choose workspace" })
    .getByRole("button", { name: "Trainer", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the sample journal" })
    .click();
  await expect(
    page.getByRole("heading", { name: "My members", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Your members", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("searchbox", { name: "Search members", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search members", exact: true })
    .fill("Meera");
  await expect(
    page.getByRole("button", { name: /AS Arjun Sharma/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /MI Meera Iyer/ }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search members", exact: true })
    .fill("");

  await page.getByRole("button", { name: /AS Arjun Sharma/ }).click();
  const nav = page.getByRole("navigation", { name: "Member sections" });
  await expect(
    page.getByRole("heading", { name: "Arjun Sharma", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(
    page.getByRole("tablist", { name: "Dashboard role" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open navigation", exact: true }),
  ).toHaveCount(0);

  await expect(page.locator(".trainer-summary-card")).toHaveCount(3);
  await expect
    .poll(() =>
      page
        .locator(".trainer-summary-card img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete &&
              (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBeTruthy();
  const date = page.getByRole("button", {
    name: "Member journal date",
    exact: true,
  });
  await expect(date.locator("span:not(.sr-only)")).toHaveCount(0);
  const box = await date.boundingBox();
  expect(box!.x).toBeGreaterThan(250);
  await date.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Close date selector", exact: true })
    .click();

  const targets = await nav.getByRole("button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }),
  );
  expect(
    targets.every((target) => target.width >= 44 && target.height >= 44),
  ).toBeTruthy();

  await expect(
    page.getByRole("button", { name: "View body composition", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("article", { name: "Overall body", exact: true }),
  ).toBeVisible();
  await selectMemberSection(page, "Coaching inbox");
  await page.getByLabel("Coach feedback", { exact: true }).fill("Shared coach goal");
  await page.getByRole("button",{name:"Send feedback",exact:true}).click();
  await returnToMembers(page);
  await page.getByRole("button", { name: /MI Meera Iyer/ }).click();
  await selectMemberSection(page, "Coaching inbox");
  await expect(page.getByText("Shared coach goal",{exact:true})).toHaveCount(0);
  await page.getByLabel("Coach feedback", { exact: true }).fill("Meera only");
  await page.getByRole("button",{name:"Send feedback",exact:true}).click();
  await returnToMembers(page);
  await page.getByRole("button", { name: /AS Arjun Sharma/ }).click();
  await selectMemberSection(page, "Coaching inbox");
  await expect(page.getByText("Shared coach goal",{exact:true})).toBeVisible();
  await expect(page.getByText("Meera only",{exact:true})).toHaveCount(0);
});

test("trainer has health, food, progress and essential coaching navigation on phones", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page
    .getByRole("group", { name: "Choose workspace" })
    .getByRole("button", { name: "Trainer", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the sample journal" })
    .click();
  await page.getByRole("button", { name: /AS Arjun Sharma/ }).click();
  const nav = page.getByRole("navigation", { name: "Member sections" });
  await expect(
    page.getByRole("heading", { name: "Arjun Sharma", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(
    page.getByRole("tablist", { name: "Dashboard role" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open navigation", exact: true }),
  ).toHaveCount(0);

  await expect(page.locator(".trainer-summary-card")).toHaveCount(3);
  await expect
    .poll(() =>
      page
        .locator(".trainer-summary-card img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete &&
              (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBeTruthy();
  const date = page.getByRole("button", {
    name: "Member journal date",
    exact: true,
  });
  await expect(date.locator("span:not(.sr-only)")).toHaveCount(0);
  const box = await date.boundingBox();
  expect(box!.x).toBeGreaterThan(250);
  await date.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Close date selector", exact: true })
    .click();

  const targets = await nav.getByRole("button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }),
  );
  expect(
    targets.every((target) => target.width >= 44 && target.height >= 44),
  ).toBeTruthy();

  for (const [label, heading] of [
    ["Nutrition & wellness", "Daily nutrition totals"],
    ["Progress", "Weekly transformation"],
    ["Coaching inbox", "Coaching inbox"],
  ]) {
    await selectMemberSection(page, label);
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }
  await selectMemberSection(page, "Workouts");
  await expect(
    page.getByRole("region", { name: "Workout muscle map" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Workout sections", exact: true }).getByRole("button", { name: "Actual log", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "No log submitted", exact: true }),
  ).toBeVisible();
  for (const view of [
    "Body & health",
    "Progress",
    "Assessment",
    "Coaching inbox",
    "Nutrition & wellness",
    "Workouts",
  ]) {
    await selectMemberSection(page, view);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBeTruthy();
    }
  }
});

test("five tabs, shared date selector and detail Back preserve member context", async ({
  page,
}) => {
  // Keep the previous-day check away from the first day of a month.
  await page.clock.setFixedTime(new Date("2026-11-27T06:30:00Z"));
  await page.goto("/");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page
    .getByRole("group", { name: "Choose workspace" })
    .getByRole("button", { name: "Trainer", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the sample journal" })
    .click();
  await page.getByRole("button", { name: /AS Arjun Sharma/ }).click();
  const nav = page.getByRole("navigation", {
    name: "Member sections",
    exact: true,
  });
  await expect(nav.getByRole("button")).toHaveCount(5);
  const dates = page.getByRole("region", {
    name: "Member date navigation",
    exact: true,
  });
  const calendar = page.getByRole("button", {
    name: "Member journal date",
    exact: true,
  });
  const originalDate = await calendar.getAttribute("data-date");
  await expect(
    dates.getByRole("button", { name: "Previous day", exact: true }),
  ).toHaveCount(0);
  await expect(
    dates.getByText("Recorded entries", { exact: true }),
  ).toHaveCount(0);
  await expect(dates).toHaveCount(0);
  await calendar.click();
  await page.getByRole('dialog',{name:'Choose date',exact:true}).getByRole('button',{name:/Thursday, November 26/}).click();
  await expect(calendar).not.toHaveAttribute("data-date", originalDate!);
  const previousDate = await calendar.getAttribute("data-date");
  await nav.getByRole("button", { name: "Food", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Food", exact: true }),
  ).toBeVisible();
  await expect(calendar).toHaveAttribute("data-date", previousDate!);
  await nav.getByRole('button',{name:'Feedback',exact:true}).click();
  await expect(
    page.getByRole("heading", { name: "Coaching inbox", exact: true }),
  ).toBeVisible();
  await expect(calendar).toHaveAttribute("data-date", previousDate!);
  await page.getByRole("button", { name: "Back to Overview", exact: true }).click();
  await nav.getByRole('button',{name:'Food',exact:true}).click();
  await expect(
    page.getByRole("heading", { name: "Food", exact: true }),
  ).toBeVisible();
  await expect(dates).toHaveCount(0);
  await nav.getByRole("button", { name: "Overview", exact: true }).click();
  await calendar.click();
  await page.getByRole('dialog',{name:'Choose date',exact:true}).getByRole('button',{name:/Friday, November 27/}).click();
  await expect(calendar).toHaveAttribute("data-date", originalDate!);
  await nav.getByRole("button", { name: "Overview", exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 280));
  const overviewScroll = await page.evaluate(() => window.scrollY);
  await nav.getByRole("button", { name: "Food", exact: true }).click();
  await nav.getByRole("button", { name: "Overview", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(overviewScroll);
  await nav.getByRole("button", { name: "Food", exact: true }).click();
  const food = page.locator(".food-row>button").first();
  const originalFood = (await food.textContent())!;
  await food.scrollIntoViewIfNeeded();
  const foodScroll = await page.evaluate(() => window.scrollY);
  await food.click();
  await expect(
    page.getByRole("heading", { name: "Edit food", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel(/^Product/).fill("Unsaved draft");
  await page.getByRole("button", { name: "Back to Food", exact: true }).click();
  await expect(food).toHaveText(originalFood);
  await expect
    .poll(() =>
      page.evaluate(
        (previous) => Math.abs(window.scrollY - previous),
        foodScroll,
      ),
    )
    .toBeLessThan(6);
  await nav.getByRole("button", { name: "Workouts", exact: true }).click();
  await page
    .getByRole("button", { name: "Edit assignment", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Edit workout", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Member journal date", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Back to Workouts", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Workouts", exact: true }),
  ).toBeVisible();
});

test('Feedback icon opens the member inbox directly and protects unsaved workout drafts',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-01T06:30:00Z'));await page.goto('/');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('group',{name:'Choose workspace'}).getByRole('button',{name:'Trainer',exact:true}).click();await page.getByRole('button',{name:'Explore the sample journal'}).click();await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 const nav=page.getByRole('navigation',{name:'Member sections',exact:true}),feedback=nav.getByRole('button',{name:'Feedback',exact:true}),date=page.getByRole('button',{name:'Member journal date',exact:true});const selectedDate=await date.getAttribute('data-date');
 await expect(nav.getByRole('button')).toHaveCount(5);await expect(nav.getByRole('button',{name:'More',exact:true})).toHaveCount(0);await expect(nav.getByRole('button',{name:'Assessment',exact:true})).toHaveCount(0);await expect(feedback).not.toHaveAttribute('aria-haspopup','dialog');await expect(feedback.locator('svg')).toHaveCount(1);await feedback.screenshot({path:'/tmp/trainer-feedback-button.png'});
 await feedback.click();await expect(page.getByRole('heading',{name:'Coaching inbox',exact:true})).toBeVisible();await expect(page.getByLabel('Coach feedback',{exact:true})).toBeVisible();await expect(feedback).toHaveAttribute('aria-current','page');await expect(page.getByRole('dialog',{name:'More member tools',exact:true})).toHaveCount(0);await expect(date).toHaveAttribute('data-date',selectedDate!);await expect(page.getByRole('heading',{name:'Feedback for Arjun Sharma',exact:true})).toBeVisible();
 await nav.getByRole('button',{name:'Workouts',exact:true}).click();await page.getByRole('button',{name:'Edit assignment',exact:true}).click();await page.getByRole('combobox',{name:'Muscle Group',exact:true}).fill('Unsaved feedback navigation draft');await feedback.click();const guard=page.getByRole('dialog',{name:'Discard unsaved changes?',exact:true});await guard.getByRole('button',{name:'Keep editing',exact:true}).click();await expect(page.getByRole('combobox',{name:'Muscle Group',exact:true})).toHaveValue('Unsaved feedback navigation draft');await feedback.click();await guard.getByRole('button',{name:'Discard changes',exact:true}).click();await expect(feedback).toHaveAttribute('aria-current','page');await expect(page.getByRole('heading',{name:'Coaching inbox',exact:true})).toBeVisible();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const bounds=await feedback.boundingBox();expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);}
});

test.describe("shared trainer date selector", () => {
 test.use({hasTouch:true});
 test('header date selector preserves member context and permits future planning',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-11-27T06:30:00Z'));await page.goto('/');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('group',{name:'Choose workspace'}).getByRole('button',{name:'Trainer',exact:true}).click();await page.getByRole('button',{name:'Explore the sample journal'}).click();await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
  const calendar=page.getByRole('button',{name:'Member journal date',exact:true});await expect(calendar).toHaveAttribute('data-date','2026-11-27');await calendar.tap();await page.getByRole('dialog',{name:'Choose date',exact:true}).getByRole('button',{name:/Sunday, November 1$/}).tap();await expect(calendar).toHaveAttribute('data-date','2026-11-01');await calendar.tap();await page.getByRole('dialog',{name:'Choose date',exact:true}).getByRole('button',{name:/Monday, November 30$/}).tap();await expect(calendar).toHaveAttribute('data-date','2026-11-30');
  await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await expect(calendar).toHaveAttribute('data-date','2026-11-30');await page.getByRole('button',{name:/Edit assignment|Assign workout/,exact:true}).click();await expect(calendar).toBeDisabled();for(const width of [320,375,430]){await page.setViewportSize({width,height:851});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 });
});
