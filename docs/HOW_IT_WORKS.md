# How it works, in simple words

Read this next to the code. You should be able to explain each part without looking.

## The path of one test

`playwright.config.ts` chooses the browsers → `kit.ts` opens the website → the test uses it by the words on the buttons → `expect` compares what it sees with what should be there → `reporter.ts` saves the steps and a picture → the website shows them.

## Six ideas to understand

1. **Use the page like a person.** The test looks for the button "Send money", not for `div.btn-3`. If a developer changes the code but the button stays, the test still works. If a screen reader cannot find the button, the test cannot find it either.
2. **Never wait a fixed time.** `expect(...).toBeVisible()` looks again and again until the thing is there, or until the time is over. "Wait 3 seconds" is either too slow or too short.
3. **Every test starts fresh.** Both live demos give each visitor a private copy, so one test cannot disturb another, and many can run at the same time.
4. **Hiding is not security.** A page test can only see that a button is missing. A server test asks the address directly. That is why both kinds exist.
5. **Fail on hidden errors.** Every page test also fails if the browser reports an error that a visitor does not see.
6. **Test the tests.** Put in a bug on purpose. If no test fails, the tests are not good enough. This idea is called mutation testing.

## Mistakes worth telling in an interview

Most of them made a test green when it should be red. That is worse than a red test, because nobody looks.

- **The old server.** The first search for the six bugs found only four. One reason: the servers of the run before were still running, so the robot tested the healthy copy. Now `local.sh` stops if a port is in use, and every server stops with its group.
- **The phone that zooms out.** The second reason: the test compared the page with `window.innerWidth`. On a phone, a page that is too wide makes the browser zoom out, so that number grows too. Now the test uses the real size of the screen.
- **The flaky test.** Later the wide page was found in one run and missed in another. Right after a click, the robot sometimes measured the old page. Now it first waits until the menu marks the new page. After that, the bug was found 10 times out of 10.
- **The same page, drawn differently.** On its first night on GitHub the robot passed 150 of 154 tests. The four picture tests failed, but the pages were right: GitHub's computer drew the letters a little differently. Now the pictures are always made in the same box (`robot/docker.sh`).
- **The speed test that stopped too early.** It stopped the clock when the title was there, but the data came later. Now it waits for the data.

## How the parts work

- **Pictures.** `toHaveScreenshot()` compares every pixel with a saved picture. Dates change every day, so they are covered first. 0.2% of the pixels may be different.
- **Speed.** The speed tests run one after another. The middle one of 40 answers is used, because one slow answer should not decide.
- **Two payments at the same moment.** `Promise.all` sends both without waiting. Only one may work.
- **Sending to Jonaki.** A test that has the same meaning as a test case carries its number, such as `BANK-T5`. `send.ts` writes a JUnit file and sends it with the project's key.
- **No second try.** `retries` is 0. A test that passes only the second time has a problem, and a second try would hide it.

## Interview questions

**What should be automated, and what not?** Things that are done often and have a clear answer, such as login, payments and permissions. Not: "does this look nice?" or a page that changes every week.

**Why Playwright and not Selenium?** It waits by itself, runs Chrome, Firefox and WebKit, tests the server with the same tool, and runs tests side by side. Selenium is older, supports more languages and is common in big companies. The ideas are the same.

**What is a flaky test, and what do you do with it?** It passes and fails with the same code. I look for the reason, usually something that was not waited for. I do not add a second try or a sleep.

**How do you choose a locator?** By role and name first, then by label, then by text. A CSS class is the last choice.

**What is the test pyramid?** Many small tests, fewer server tests, few page tests, because page tests are slow. The bank and Jonaki have the small ones in their own code. Nikhut is the upper part.

**What is the difference between smoke and regression testing?** Smoke: does it start at all? Regression: does everything that worked before still work? The nightly run is a regression test.

**Where do your tests get their data?** From the demo data. Each page test has its own copy, and each server run makes a new database.

**How do you test something that you cannot see, such as a double payment?** I send the same request twice at the same moment and then read the balance.

**What happens when a test fails at night?** The run turns red on GitHub. The website shows the step that failed, the message and a picture. First I check: is it the website or the test?

**Can these tests prove that there are no bugs?** No. They show that the things I thought of still work.

**What would you improve?** Real phones, more users at the same time (a load test), and more bugs on purpose, made by a tool.

## Try it yourself

1. Add a seventh bug to `faults.ts` and see which test finds it.
2. Change `changePage` in `places.ts` to 50 and see what the speed test writes.
3. Take away the line with `aria-current` in `kit.ts` and run one test ten times with `--repeat-each 10`.
