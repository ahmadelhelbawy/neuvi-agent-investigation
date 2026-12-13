# Future capabilities for the Investigation Agent

What the agent does today, what we propose next, and the outside evidence behind each proposal. The in-app page "What's built and what's next" is the short version of this document.

**Status of the sources.** Gathered by web research on 2026-12-13. Items marked *(abstract)* were read at the abstract or page level; items marked *(snippet)* were seen only in search-result excerpts and their numbers should be re-checked before being quoted externally. Preprints are not peer reviewed. Legal items need review by counsel.

## What does not change

1. Alerts are delivered on their own path, before and independent of investigation.
2. Armed Robbery alarms and the emergency response are never delayed, softened or cancelled by the agent. The agent never declares a scene safe.
3. Findings are advice: cited observations, no accusations, no identification of people. People decide.
4. No automatic filtering in production until it has been measured and a customer has turned it on.
5. If the agent fails, the alert arrives without findings. Nothing is lost.

Current behaviour is documented in detail in [`RESEARCH.md`](RESEARCH.md) §2 and §4.

## 1. False-positive reduction

**Today.** When frames clearly support normal shopping, the finding says so. The agent logs "would have filtered" in the background. No alert is hidden.

**Proposed.** A low-priority lane (visible, reviewable, never deleted), enabled per store only after the background log shows an agreed accuracy; a till cross-check for items seen leaving a shelf.

**Evidence.**
- Seventeen vision-language models tested on paired dangerous and safe images showed an "overreaction problem": high recall, but 31–96% of safe scenes called dangerous *(abstract)*. https://arxiv.org/abs/2505.15367 — The harmless verdict needs its own measurement on look-alike footage.
- ANSI/TMA-AVS-01 scores alarms from level 0 to 4 by how well a threat is confirmed, to help emergency centres prioritise *(snippet)*. https://tma.us/standards/tma-avs-01-alarm-validation-standard/ — A useful vocabulary for evidence strength. It was written for intrusion alarms, not shoplifting.
- NVIDIA's VSS blueprint documents an alert-verification workflow where a vision-language model reviews detector alerts *(snippet)*. https://docs.nvidia.com/vss/vision-agent/agent-workflows/alert-verification — The same pattern: verify after the alert, do not gate it.

## 2. Active evidence retrieval

**Today.** One follow-up for stored evidence of the same incident, then stop.

**Proposed.** The agent names what it needs (earlier, later, a crop of the hands, a neighbouring camera) within a strict per-incident budget, and every extra frame is logged with its origin.

**Evidence.**
- VideoAgent (ECCV 2024): a language model decides whether it has seen enough and retrieves more frames if not, reaching strong question-answering results with about eight frames on average *(abstract)*. https://arxiv.org/abs/2403.10517 — Small budgets and targeted requests work.
- Instruct2Alert (2026 preprint): frame-level answers are "local and unstable"; better prompting raised recall but nearly doubled false alerts, and the fix was to separate visual checks from temporal logic *(abstract)*. https://arxiv.org/abs/2612.12805 — Let the model answer what is visible; let code handle sequence.

## 3. Temporal behavior understanding

**Today.** Up to four ordered stills with timing. Shoplifting needs at least two frames spread over time.

**Proposed.** Short clips around the alert; one person's path grounded in the detector's own tracking; aisle-to-checkout journeys.

**Evidence.**
- LAVAD (CVPR 2024) detects anomalies with no training, using captions and language-model reasoning *(snippet)*. https://arxiv.org/abs/2404.01014 — A later comparison lists it behind tuned methods on UCF-Crime *(snippet)*. https://arxiv.org/html/2510.02155v1
- Zero-shot concealment detection on 169 staged clips: 89.5% precision, 59.3% recall *(snippet)*. https://arxiv.org/html/2604.14846v1 — Plausible precision; sparse sampling misses events.
- VidHalluc (CVPR 2025): video models hallucinate actions and the order of events *(snippet)*. https://openaccess.thecvf.com/content/CVPR2025/papers/Li_VidHalluc_Evaluating_Temporal_Hallucinations_in_Multimodal_Large_Language_Models_for_CVPR_2025_paper.pdf — Order should come from timestamps.

## 4. Contextual investigation

**Today.** Frames only. Store, camera and detector details are deliberately withheld from the model.

**Proposed.** Store zones, opening hours, till events, and a behaviour-only memory of similar past incidents and how staff resolved them.

**Evidence.**
- With one agent per camera exchanging yes/no answers, false alarms compounded as cameras were added (accuracy on absent objects fell from 79.9% to 46.6% between 4 and 32 cameras); sharing calibrated probabilities or making one joint call fixed it *(abstract)*. https://arxiv.org/abs/2611.38272 — Weigh several views together; do not vote.
- NVIDIA's multi-camera tracking builds a cross-camera identity from appearance rather than biometrics *(snippet)*. https://www.nvidia.com/en-us/ai-data-science/ai-workflows/multi-camera-tracking/ — Whether regulators accept appearance matching as non-biometric is an open legal question.
- A vendor describes matching scan gestures against till events *(vendor marketing, no independent evaluation found)*. https://scanwatch.tech/scan-avoidance-detection/

## 5. Incident prioritization

**Today.** Fixed by product: Armed Robbery first, Shoplifting in time order.

**Proposed.** Order by evidence strength and stakes; group repeats into one incident; a daily view of what went unreviewed.

**Evidence.**
- Clinical studies report 72–99% of alarms are false *(snippet)*. https://www.ncbi.nlm.nih.gov/books/NBK555522/
- An ACM survey covers alert fatigue in security operations centres and the trade-offs of mitigation *(snippet)*. https://dl.acm.org/doi/full/10.1145/3723158 — Rank and group; never silently suppress.

## 6. Automated investigation summaries

**Today.** Up to four cited observations and a statement of limits per incident.

**Proposed.** A one-page incident file, an end-of-shift digest, and patterns across incidents, all built from the same cited observations.

**Evidence.**
- VidHalluc (above) and EventHallusion https://arxiv.org/html/2409.16597v6 — every sentence needs a frame citation that software checks.
- UCA adds 23,542 timed sentence annotations to UCF-Crime and finds mainstream models "perform poorly on surveillance video" *(abstract)*. https://arxiv.org/abs/2309.13925 — A candidate dataset for scoring grounded descriptions.

## 7. Intelligent escalation

**Today.** Armed Robbery follows a fixed ladder; police requests are manager-only with a written reason.

**Proposed.** Evidence-based suggestions for who should see a shoplifting incident, nudges for strong unreviewed incidents, and alert-to-acknowledgement timing.

**Evidence.**
- EU AI Act Article 14(4)(b): people overseeing a system must stay aware of automation bias *(statute text)*. https://artificialintelligenceact.eu/article/14/ — Show evidence before verdict; track how often reviewers simply agree.
- Learning-to-defer research gives principled thresholds for handing uncertain cases to people. https://proceedings.mlr.press/v206/mozannar23a/mozannar23a.pdf

## 8. Communication agents

**Today.** In-app alerts with sound and push. Messaging and voice channels are test-only.

**Proposed.** A notification agent that writes for each role and channel, and an urgent call agent that phones the manager during an Armed Robbery alarm. Both speak only from cited findings, and neither sits in front of the alarm.

**Evidence.**
- Speech-to-speech models with tool calling and telephony are available off the shelf *(official docs)*. https://developers.openai.com/api/docs/guides/realtime
- FCC ruling 24-17: AI-generated voices count as "artificial" under US robocall law, so calls need prior consent *(FCC text)*. https://docs.fcc.gov/public/attachments/FCC-24-17A1.pdf — Call opted-in staff only.
- Many US local ordinances restrict automatic dialers that call police directly; the sanctioned machine route is ASAP-to-PSAP from monitoring centres *(snippets; varies by jurisdiction)*. https://asap911.org/ — The agent never calls emergency services itself.

## 9. Learning from human feedback

**Today.** Reviews are recorded permanently but not linked to the finding, and the agent does not learn from them.

**Proposed.** Link each review to the finding seen; reuse a store's reviewed incidents as examples at investigation time; bounded, reversible per-store calibration, tested in the background first.

**Evidence.**
- Retrieval of previously reviewed events as examples improved agreement with a human panel for every model tested, with 84% handled automatically and the rest sent to people *(abstract)*. https://arxiv.org/abs/2612.16462 — Per-store learning without retraining.
- Periodic on-site adaptation for pose-based shoplifting detection beat offline baselines in 91.6% of evaluations *(abstract)*. https://arxiv.org/abs/2603.04723 — Store drift is real.

## More ideas

| Idea | Why | Note |
| :-- | :-- | :-- |
| A second look at its own work | Remove any statement the frames do not show before reporting | One study found added verification passes did not fix compounding errors across agents; measure it |
| Bystander privacy | Blur everyone outside the incident before a frame leaves the store | — |
| A vision model inside Neuvi | Footage stays in house; fixed cost; outside outages stop mattering | — |
| Ask the incident | Staff ask a follow-up in plain words; the agent answers from evidence or says it cannot tell | Same citation rule as findings |
| A scorecard for customers | Human-labelled test set; every change measured before release | SteelBench found model-written labels inflated same-family accuracy by up to 17 points *(abstract)* https://arxiv.org/abs/2607.05264 |
| A readable trail per finding | Frames, model version and rules applied, for engineers and auditors | — |

## Stay away from

- **Face recognition and repeat-offender matching.** The US FTC banned Rite Aid from using it for five years after it falsely tagged shoppers. https://www.ftc.gov/news-events/news/press-releases/2023/12/rite-aid-banned-using-ai-facial-recognition-after-ftc-says-retailer-deployed-technology-without — Remote biometric identification is prohibited or high-risk under the EU AI Act. https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5
- **Benchmark numbers as a promise.** Public anomaly benchmarks and staged clips do not predict accuracy in a real store, where the evidence is brief, small and often hidden.

## Five cautions to design around

1. Vision models over-call danger. A verifier does not automatically improve precision.
2. Benchmarks do not transfer to real stores.
3. Models misreport actions and their order. Enforce citations and ordering in code.
4. Votes across cameras or agents compound false alarms.
5. Automated calls and biometric identification are legally constrained and vary by country.
