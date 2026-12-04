# CPU Scheduling Basics

**Who runs next, how fast we switch, and how we measure "good"**

Operating Systems · CPU Scheduling

Note: Open with: "A bank has one counter and ten customers. Some need 1 minute, one needs 30. In what order would you serve them, and how would you prove your order is better?" That question is the whole topic. About 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. CPU–I/O burst cycle
2. When scheduling decisions happen
3. Preemptive vs non-preemptive
4. Dispatcher and dispatch latency
5. Five criteria and the formulas
6. Worked numericals

Note: Tell students that the formulas from today are used in every Gantt-chart question in the next class.

---

## CPU–I/O burst cycle

```text
[== CPU ==][-- I/O --][== CPU ==][-- I/O --][= CPU =] exit
```

- Many **short** bursts, few long ones
- I/O-bound: short bursts · CPU-bound: long bursts
- While one waits for I/O, another uses the CPU

Note: Ask: "What does the CPU do during an I/O burst in a single-program system?" Nothing, it idles. Multiprogramming plus scheduling fixes that.

---

## When does the scheduler run?

| # | Event | Choice forced? |
|---|---|---|
| 1 | Running → Waiting | yes |
| 2 | Running → Ready (interrupt) | no |
| 3 | Waiting → Ready (I/O done) | no |
| 4 | Terminates | yes |

Only 1 and 4 → **non-preemptive** · also 2, 3 → **preemptive**

Note: Draw these four arrows on the state diagram from the earlier class. This table is a frequent 4-mark question.

---

## Preemptive vs non-preemptive

| | Non-preemptive | Preemptive |
|---|---|---|
| CPU leaves | block / exit | also timer, higher priority |
| Timer needed | no | **yes** |
| Response | can be poor | good |
| Risk | convoy effect | race conditions, more switches |
| Examples | FCFS, SJF | RR, SRTF |

Note: Ask: "Why does preemption create race conditions?" A process can be stopped halfway through updating shared data.

---

## The dispatcher

Gives the CPU to the process the scheduler chose:

1. **Switch context**
2. **Switch to user mode**
3. **Jump** to the right place in the program

**Dispatch latency** = time to stop one process and start another

Note: The scheduler decides (policy); the dispatcher acts (mechanism). Ask a student to explain the difference in one sentence.

---

## Dispatch latency

```text
| P0 runs | interrupt | save P0 | pick P1 | load P1, user mode, jump | P1 runs |
          |<-------------- dispatch latency -------------->|
```

- Invoked on **every** switch → must be fast
- Linux: `vmstat 1` → `cs` column

Note: Mention real-time systems split latency into a conflict phase and a dispatch phase.

---

## Five criteria

| Criterion | Goal |
|---|---|
| CPU utilisation | **max** |
| Throughput | **max** |
| Turnaround time | **min** |
| Waiting time | **min** |
| Response time | **min** |

Note: Mnemonic: "max the two rates, min the three times". Ask: "Which one can the scheduler actually change?" Only waiting time; burst and I/O times are fixed.

---

## The formulas

$$TAT = CT - AT \qquad WT = TAT - BT \qquad RT = ST - AT$$

- Throughput = completed ÷ total time
- Utilisation = busy ÷ total time
- Check: **ΣWT = ΣTAT − ΣBT**
- Non-preemptive: RT = WT

Note: Write these in a corner of the board and leave them there. The check catches most arithmetic slips.

---

## Worked example: FCFS

| P | AT | BT | CT | TAT | WT |
|---|---|---|---|---|---|
| P1 | 0 | 5 | 5 | 5 | 0 |
| P2 | 1 | 3 | 8 | 7 | 4 |
| P3 | 2 | 8 | 16 | 14 | 6 |
| P4 | 3 | 6 | 22 | 19 | 13 |

`| P1 0-5 | P2 5-8 | P3 8-16 | P4 16-22 |` · avg TAT **11.25**, avg WT **5.75**

Note: Fill the table with the class row by row. Check: ΣTAT 45 − ΣBT 22 = 23 = ΣWT. Throughput 4/22, utilisation 100%.

---

## Same set, preemptive SRTF

`| P1 0-1 | P2 1-4 | P1 4-8 | P4 8-14 | P3 14-22 |`

| | Avg TAT | Avg WT | Avg RT |
|---|---|---|---|
| FCFS | 11.25 | 5.75 | 5.75 |
| SJF (non-pre.) | 10.75 | 5.25 | 5.25 |
| SRTF | 10.5 | 5 | 4.25 |

P1: RT = 0 but WT = 3

Note: Use P1 to show that response and waiting time differ under preemption.

---

## Idle time and dispatch latency

- Idle: P1(0,4), P2(6,3), P3(7,2) → busy 9 of 11 → **81.82%**
- Idle time is **not** anyone's waiting time
- Earlier set + 1 unit latency per switch → ends at 25
- Utilisation 22/25 = **88%**, throughput 4/25

Note: Ask: "Where did the 3 lost units go?" Three switches between four processes.

---

## Convoy effect

Arrive together: P1 = 24, P2 = 3, P3 = 3

| Order | Avg WT |
|---|---|
| P1, P2, P3 | 17 |
| P2, P3, P1 | **3** |

Note: Short jobs behind a long one: the convoy. It motivates SJF and preemption, next class.

---

## Goals by system type

| System | Main goals |
|---|---|
| Batch | throughput, turnaround, utilisation |
| Interactive | response time, proportionality |
| Real-time | deadlines, predictability |
| All | fairness, balance, policy enforcement |

Note: Ask the class which goals matter for an ATM network, a payroll batch job, and a pacemaker.

---

## Exam patterns

- Define dispatcher, dispatch latency
- Scheduler vs dispatcher
- Four decision points; preemptive vs non-preemptive
- List criteria (max/min)
- Compute CT, TAT, WT, RT, averages
- Throughput and utilisation with idle / latency

Note: Remind them: draw the Gantt chart first, then the table, then the check.

---

## Summary

- Scheduler chooses; dispatcher switches
- Non-preemptive: cases 1 and 4 only
- Max utilisation, throughput; min TAT, WT, RT
- TAT = CT − AT, WT = TAT − BT, RT = ST − AT
- Latency lowers utilisation (100% → 88%)

**Exercise:** FCFS, P1 (AT 0, BT 4), P2 (AT 1, BT 3), P3 (AT 2, BT 1). Find average TAT, WT and CPU utilisation.

Note: Answer: Gantt P1 0–4, P2 4–7, P3 7–8. CT 4, 7, 8; TAT 4, 6, 6 → avg 16/3 = 5.33; WT 0, 3, 5 → avg 8/3 = 2.67; utilisation 8/8 = 100%, throughput 3/8.
