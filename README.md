<div align="center">

# Nikhut

**নিখুঁত · Without a fault.**

A robot that uses my two live websites like a real person. It logs in as every role, sends money, reports bugs and writes down every step. Then it does it again on a copy with six bugs put in on purpose, to prove that the tests really work.

<a href="https://mortaja-nijul.github.io/nikhut-robot-tester/"><img src="https://img.shields.io/badge/Live%20results-3D1430?style=for-the-badge&logo=github&logoColor=white" alt="Live results"></a>
<a href="https://nijul.vercel.app"><img src="https://img.shields.io/badge/Portfolio-6D2857?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>

<img src="https://img.shields.io/badge/Playwright-1.66-2B5B2E?style=for-the-badge" alt="Playwright">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/axe--core-Accessibility-663399?style=for-the-badge" alt="axe-core">
<img src="https://img.shields.io/badge/GitHub%20Actions-Every%20night-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions">
<img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19">

[![Robot](https://github.com/mortaja-nijul/nikhut-robot-tester/actions/workflows/robot.yml/badge.svg)](https://github.com/mortaja-nijul/nikhut-robot-tester/actions/workflows/robot.yml)

</div>

---

<p align="center"><img src="docs/pictures/latest.png" width="100%" alt="Timeline of a real run, drawn like a loom: three robots, every test is one piece of thread"></p>

| Bugs on purpose: all six were found | Every test shows its steps and a picture |
|---|---|
| ![The same timeline with failed tests in orange](docs/pictures/broken.png) | ![A test that sends money, step by step](docs/pictures/steps.png) |

## What it tests

| Website | What it is |
|---|---|
| [Bank of North Bengal](https://github.com/mortaja-nijul/bank-management-system) | A bank with nine roles |
| [Jonaki](https://github.com/mortaja-nijul/jonaki-bug-tracker) | Bug tracking and test management with six roles |

## What it checks

| Kind | In simple words |
|---|---|
| **Journeys** | Whole tasks: send money, pay a cheque, take a bug from found to fixed |
| **Roles** | Every person opens every page of their menu, on a computer and on a phone |
| **Servers** | Questions sent straight to the server: who may open what, double payments, two people at the same moment |
| **Accessibility** | Faults that stop people with weak eyes, a keyboard or a screen reader (WCAG 2.1 AA) |
| **Speed** | From the click until the data is on the page, with a limit |
| **Pictures** | Compares a page with a saved picture, and finds changes that no word test can see |

The journeys and roles run in Chrome, Firefox and Safari's engine (WebKit).

## Who tests the tests?

A test that never fails proves nothing. So [`robot/break.ts`](robot/break.ts) copies both projects and puts in six bugs. Each one must be found.

| Bug | Found by |
|---|---|
| A cheque is paid even if somebody changed the amount | A journey |
| A teller may approve large cash on the server | A server test |
| Small text is too light to read | Accessibility and pictures |
| A developer can close their own fix | A server test and a journey |
| The Reports page is wider than a phone | Roles, on a phone |
| The Coverage page needs two seconds | Speed |

The first time, two of them were **not** found, because of mistakes in the robot. That story is in [How it works](docs/HOW_IT_WORKS.md).

## Every night

1. GitHub starts the robot at 2:17 at night in Dhaka.
2. It tests the live websites in three browsers, and fresh copies of both servers.
3. The results go to Jonaki, where they count in the release check. A Jonaki server is started for this, so the live demo is not changed.
4. The robot puts in the six bugs and searches for them.
5. The [results website](https://mortaja-nijul.github.io/nikhut-robot-tester/) gets the new results.
6. If a test failed or a bug was missed, the run turns red.

## Project structure

```
.
├── tests/
│   ├── websites/       # roles and journeys, by the words on the buttons
│   ├── servers/        # straight to the server, without a page
│   └── checks/         # accessibility, speed and pictures
├── robot/
│   ├── kit.ts          # how the robot uses a website
│   ├── people.ts       # every role and the menu it must see
│   ├── faults.ts       # the six bugs
│   ├── break.ts        # makes the broken copy
│   ├── reporter.ts     # writes the results for the website
│   ├── send.ts         # sends the results to Jonaki
│   ├── local.sh        # starts fresh copies of both projects
│   └── docker.sh       # runs a command in a box that has the three browsers
├── site/               # the results website
└── docs/               # how it works, real problems, pictures
```

## Run it

Needs Node.js 22.

```bash
npm install
npx playwright install chromium
npm run robot      # tests the two live websites in Chrome, without the picture tests
npm run site       # shows the results
```

The picture tests need Docker, because every computer draws letters a little differently:

```bash
robot/docker.sh npx playwright test pictures
```

The server tests need both projects on your computer, PostgreSQL 16, and a database user for each (`bank` and `jonaki`, with permission to create databases):

```bash
BANK_DIR=../bank-management-system JONAKI_DIR=../jonaki-bug-tracker robot/local.sh npx playwright test
```

Run `npm install`, `cp .env.example .env` and `npm run build:preview` in both projects first.

## Read more

- [Real problems and how this project handles them](docs/REAL_PROBLEMS.md)
- [How it works, in simple words](docs/HOW_IT_WORKS.md)

## Known limits

Safari is tested with WebKit, its engine, not on a real Mac or iPhone. The phone is a phone-size Chrome, not a real phone. The speed numbers depend on the computer that runs the robot, so they show sudden changes, not exact speed. The accessibility check finds only faults that a program can see. And no number of tests can prove that there are no bugs left.

## Author

**Khandokar Mortaja Nijul**, Computer Science and Engineering, Daffodil International University

[Portfolio](https://nijul.vercel.app) · [GitHub](https://github.com/mortaja-nijul) · [LinkedIn](https://www.linkedin.com/in/mortaja-nijul-9a5a9b1ba)

## License

[MIT](LICENSE) © 2026-2027 Khandokar Mortaja Nijul

The fonts and libraries keep their own licences, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
