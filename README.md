# Artisan grant and scheme finder

A free, single-page tool for artisans, self-help groups and cooperatives in **India** and the **Philippines**. Answer a
short questionnaire (your craft, where you work, who is applying, what you need) and it lists the support schemes it
knows. For each one it shows **the conditions it checked** (met, not met, or "you must confirm"), **what the scheme gives**
(each line marked grant, loan, refundable, in kind, training or a registration step), **the deadline**, **how to apply**
with the official link, and **the source and date** behind it. Part of **Open MSME**, open-source tools for micro and small
businesses in India and the Philippines.

## What it does

- **India.** PM Vishwakarma (all its conditions: the 18 trades, age, one member per family, no government service, the
  five-year loan check, and whether registration is still open); the Development Commissioner (Handicrafts) Pehchan card;
  NHDP marketing events; NHDP training, design workshops and toolkits; the cluster scheme CHCDS; NABARD's off-farm support;
  export support through EPCH and Market Access Support (MAS); Udyam registration as a free step; a pointer for handloom
  weavers to DC (Handlooms). The Market Access Initiative and Transport and Marketing Assistance are shown as **closed**.
- **Philippines.** DOST SETUP (refundable, interest-free), DTI Shared Service Facilities (for a cooperator; individuals can
  use one), and GREAT Women Project 2, shown as **ended in 2022**.
- **Needs only order the list.** Ticking "tools" or "exporting" puts the schemes that serve it first. Nothing is hidden.
- **Figures are editable.** Every PM Vishwakarma, MAS and SETUP figure is in a "Figures used" panel with its source. A
  changed figure is named above the results and on the card that uses it. Figures from a news report are marked
  **check current rules** in the page.
- Answers are kept in this browser (localStorage) and can be printed or saved as PDF.

## Who it's for

Artisans and craft groups who have heard of "some scheme" and want to know which ones to ask about, at which office, with
what papers. Also the NGOs, SHG federations and cluster workers who help them.

## Ways this tool could mislead, and what it does about each

| Risk | Design | Test |
|---|---|---|
| A closed, ended or possibly closed scheme shown as open | MAI, TMA and GREAT Women 2 are "Closed: do not apply". PM Vishwakarma always carries "registration may be closed" (target met September 2025). NHDP and CHCDS always carry "approved to 2025-26; Budget 2026-27 announced a programme to integrate them". None of these can show "Matches" | tests 1-2 |
| An unanswered question read as a pass | Every condition is ✓, ✗ or ?. A blank form gives no match in either country. A mistyped number counts as unanswered, never zero | tests 3-5 |
| A loan shown as a grant | Each benefit line has a kind. Loans and refundable aid are badged "Loan: repay" / "Refundable: repay" and their text says repay. DOST SETUP says "not a grant" | test 6 |
| The wrong craft mapping | Crafts are a fixed list, each mapped to a portal trade, "no" or "ask". A craft not named among the 18 trades is a question for the CSC, never a refusal; handloom weaving is a refusal for PM Vishwakarma and DC (Handicrafts), and points to DC (Handlooms) | tests 8-9 |
| The wrong applicant | PM Vishwakarma refuses groups; SSF refuses individuals as cooperator but tells them to use a facility; CHCDS tells a lone artisan to go through the cluster | test 10 |
| An empty or filtered list read as "nothing for you"; stale terms or a passed deadline read as current | Needs never hide a scheme. When nothing fits, the summary says what the tool does not cover. Terms older than 180 days are flagged. A dated deadline shows days left or days since it passed, with "today" taken at each change | tests 11-13 |

## The named rules it implements

Every figure and status lives in one file, `assets/schemes.js`, with its source. Sources read on 29 December 2026 unless
marked otherwise. "Secondary" means a news report, a listing, or a search excerpt of an official page that would not load.

| Rule | What the tool uses | Source (date) |
|---|---|---|
| **PM Vishwakarma**, Ministry of MSME | 18 trades (and the note that iron/metal trades include bronze, brass, copper, dias, utensils, figurines); age 18+; unorganised sector, self-employed; no PMEGP / PM SVANidhi / Mudra or similar loan in the past 5 years; one member per family (husband, wife, unmarried children); no government service in the family. Benefits: certificate and ID; 5-7 days basic and 15 days advanced training at ₹500 a day; toolkit ₹15,000; loans ₹1 lakh (18 months) and ₹2 lakh (30 months) at 5%; ₹1 per digital transaction up to 100 a month; marketing support. "Target already achieved in September 2025" | [pmvishwakarma.gov.in](https://pmvishwakarma.gov.in/) (read 29 Dec 2026) |
| **National Handicrafts Development Programme (NHDP)**, DC (Handicrafts) | Marketing Support and Services pays space rent, infrastructure, publicity, TA/DA and freight for artisans at events in India, boarding and lodging for nominated artisans abroad; GSHPP, CSUP and design workshops of 1 to 6 months, 20 to 30 per batch | [PIB, 13 Feb 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2227423) |
| NHDP and **CHCDS** periods | NHDP ₹837 crore for FY2022-26; CHCDS ₹142.5 crore for FY2022-26; Improved Toolkit Distribution | [PIB backgrounder, 9 Dec 2025](https://pib.gov.in/PressReleasePage.aspx?PRID=2200859) |
| Union Budget 2026-27: **National Handloom and Handicraft Programme** to integrate existing schemes | Why NHDP and CHCDS always ask you to confirm | [PIB backgrounder, National Handloom Day, 6 Aug 2026](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc202686945201.pdf) |
| NHDP infrastructure proposals invited for 2026-27 (**secondary**: search excerpt, file did not load) | CHCDS deadline note | [DC (Handicrafts) notice, 24 Mar 2026](https://handicrafts.gov.in/cmsUpload/20260324174142Infra%20Advt%202026-27.PDF) |
| **Pehchan** card: Aadhaar-linked, after field verification; cardholders can avail NHDP and CHCDS (**secondary**: search excerpt of the DC (Handicrafts) portal) | Pehchan step; a missing card is "?" on NHDP and CHCDS, never ✗ | [indian.handicrafts.gov.in](https://indian.handicrafts.gov.in/en) (29 Dec 2026); [Pehchan form](https://handicrafts.gov.in/ApplyOnline/ArtisanHelp/FrmArtisanIDCard.aspx) |
| Handloom NHDP (DC Handlooms) continues in 2026-27 | Handloom pointer only | [PIB, 28 Jul 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2290320); PIB backgrounder, 6 Aug 2026 |
| **NABARD** off-farm: exhibitions and melas, rural haats and marts, Off-Farm Producer Organisations from 2016-17 (**secondary**: search excerpts; nabard.org returned errors) | NABARD card, always "?" on what is open this year; no amounts | [NABARD Integrated Report 2023-24](https://www.nabard.org/irreport2023-24/bridging-marketing-barriers-nabards-efforts-in-market-access-for-producers.html); [Lok Sabha starred Q 253, 3 Aug 2018](https://cms.neva.gov.in/NeVA/LS/FileStructure/AssemblyFiles/16/15/20180803/Starred/253.pdf) |
| **Market Access Support** (Export Promotion Mission) replaces MAI; TRACE and LIFT need an Intent-to-Claim first | Export card; MAI closed | [PIB, Export Promotion Mission](https://pib.gov.in/PressReleasePage.aspx?PRID=2232079) (24 Feb 2026) |
| MAS airfare up to 95% micro and small, 80% others; council membership at least 3 months (**secondary**: news reports of the November 2026 amendment) | Export card checks; marked check current rules | [The Policy Edge](https://www.policyedge.in/p/export-promotion-mission-widens-airfare-certification-and-freight-support-for-exporters); [IANS / The Hans India](https://www.thehansindia.com/business/centre-amends-rules-to-enhance-support-for-exporters-1143285) (18 Nov 2026) |
| TMA foreclosed, Notification No. 17/2/2021-EP (Agri.IV) (**secondary** reproduction) | TMA closed | [TaxGuru](https://taxguru.in/dgft/govt-forecloses-tma-scheme-specified-agriculture-products.html) (25 Mar 2022) |
| **MSME classification**, S.O. 1364(E) of 21 Mar 2025: micro ≤ ₹2.5 cr investment and ≤ ₹10 cr turnover, small ≤ ₹25 cr / ₹100 cr, medium ≤ ₹125 cr / ₹500 cr; both tests; exports left out; registration free | Printed beside the Udyam question; the tool takes the class from your certificate and does not classify | [udyamregistration.gov.in](https://udyamregistration.gov.in/) (from 1 Apr 2025) |
| **DOST SETUP**: up to ₱5 million, repaid over 3 years without interest, repayment after the first year (**secondary**: news report quoting the DOST Secretary) | SETUP card; marked check current rules | [Daily Tribune, 16 Aug 2026](https://tribune.net.ph/2026/08/16/getting-setup-by-dost); apply through the PSTO: [DOST Region 6, 24 Oct 2022](https://region6.dost.gov.ph/?p=2452) |
| SETUP: no unsettled accountabilities with DOST (**secondary**: search excerpt of an Inquirer column, undated) | A "?" condition only, never ✗ | [Inquirer Business](https://business.inquirer.net/419361/i-was-wrong-there-is-zero-percent-interest) |
| **DTI Shared Service Facilities**: machinery, equipment and training to a qualified cooperator; who can be one; documents (**secondary**: listing of a DTI Caraga call, deadline 15 Aug 2025) | SSF card and its passed deadline | [fundsforcompanies listing](https://fundsforcompanies.fundsforngos.org/?p=18183) |
| **GREAT Women Project 2** concluded; exit conference 31 May 2022 (**secondary**) | Closed | [Manila Bulletin, 6 Jun 2022](https://mb.com.ph/2022/06/06/over-800-entrepreneurs-benefit-from-great-women-project-2/); [PCW](https://pcw.gov.ph/ph-canada-project-concludes-with-over-800-women-microenterprises-assisted-across-9-regions/) |

The catalog entry named "DOST SSF". No DOST programme by that name was found: Shared Service Facilities is a DTI
programme, and DOST's equipment support for small firms is SETUP, so the tool lists those two.

## Install and run

A static page: no build step, no dependencies, no network calls.

```sh
python3 -m http.server 8137
```

Then open <http://localhost:8137/>. Tests (Node 20 or later): `node --test`.

## Scope and accuracy

- **It does not make anyone eligible.** "Matches" means every condition the tool can check from your answers is met. The
  office decides. Most cards end at "Confirm first", on purpose: whether PM Vishwakarma still registers, whether NHDP and
  CHCDS continue under a new name, what NABARD has open this year, and which conditions DOST applies to SETUP (no official
  SETUP 4.0 guideline was read) cannot be read from any answer.
- **Deadlines.** None of these schemes publishes a standing closing date. The tool says so instead of inventing one. The
  only dated deadline is a passed regional SSF call.
- **Amounts are the published figures**, multiplied out exactly in whole paise (₹500 × days, ₹1 × 100 transactions). No
  amount is worked out for NHDP, CHCDS, NABARD or SSF support because none was published in the sources read. MAS, TRACE and
  LIFT amounts are left to the Export Scheme & Grant Finder.
- **Not covered:** State and district schemes; bank loans such as PMEGP, Mudra, CGTMSE and Stand-Up India (see the Udyam
  Loan Scheme Matcher); handloom schemes in detail; awards such as Shilp Guru and the National Awards; social security
  schemes; Philippine regional DTI programmes, SB Corp loans, CITEM fairs (see the Export Scheme & Grant Finder) and TESDA.
- **Not confirmed:** current NHDP and CHCDS guidelines (handicrafts.gov.in would not load); every NABARD term; the SETUP
  figures beyond one news report; the national SSF call; any GREAT Women successor. PM Vishwakarma's loan rule for borrowers
  who fully repaid Mudra or PM SVANidhi is reported in some versions of the guidelines but not on the portal, so the tool asks.
- **Data stays on your device.** Answers are saved in this browser's localStorage under `omsme-agsf-v1`. Anyone who uses
  this browser profile on this device can read them. The tool asks for no name, Aadhaar or ID number. Nothing is sent
  anywhere. Different devices do not sync.

MIT licensed.
