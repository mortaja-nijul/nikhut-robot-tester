# Real problems and how this project handles them

Rows with a number come from official reports, a company's own publication or news. The others are common risks. This project shows one way to reduce each problem.

| Problem | What this project does | Where |
|---|---|---|
| A bank goes live before it is ready. In 2018 customers of the British bank TSB were locked out after it moved to a new system, and some could see the accounts of other people. It was fined £48.65 million in 2022 [1] [2] | Every role is checked against every protected address, and a customer tries to open someone else's account | `tests/servers/bank.spec.ts` |
| A test passes, but not because the software is right. In 2024 a faulty update of the security company CrowdStrike stopped about 8.5 million Windows computers. A fault in its own checking tool had let the update through [3] [4] | Six bugs are put in on purpose, and every one must be found | `robot/break.ts` |
| Tests that sometimes pass and sometimes fail. Google wrote in 2016 that almost 16% of its tests were like that [5] | No second tries, no fixed waiting, and a fresh copy for every page test | `playwright.config.ts` |
| Text that is hard to read. In 2026 low contrast was found on 83.9% of one million home pages [6] | The accessibility check fails on it, in light and dark colours | `tests/checks/accessibility.spec.ts` |
| A page works on the developer's computer but not in another browser or on a phone | Chrome, Firefox and WebKit, and a check that no page is wider than a phone | `tests/websites/` |
| A customer presses Send twice | Two fast clicks on the page, and the same request twice to the server | `tests/websites/bank.spec.ts` |
| A page gets slower little by little, and nobody notices | A limit for each page | `tests/checks/speed.spec.ts` |
| A change moves or recolours something by mistake | The page is compared with a saved picture | `tests/checks/pictures.spec.ts` |
| Nobody reads the test results | They go to the bug tracker, and to a website that anyone can understand | `robot/send.ts` |

Nikhut is a small project. It does not claim that it could have stopped these events.

## Sources

1. Financial Conduct Authority, 2022: https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings
2. Computer Weekly, 2019, with the findings about testing: https://www.computerweekly.com/news/252474170/TSB-programme-pulled-apart-in-report-on-IT-meltdown TSB's board did not agree with every part of that report.
3. TechTarget, July 2024: https://www.techtarget.com/cybersecurity/news/366596579/CrowdStrike-Content-validation-bug-led-to-global-outage
4. TechTarget, about CrowdStrike's own report, August 2024: https://www.techtarget.com/searchSecurity/news/366602392/CrowdStrike-details-errors-that-led-to-mass-IT-outage
5. Google Testing Blog, 2016: https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html
6. WebAIM Million, 2026: https://webaim.org/projects/million/
