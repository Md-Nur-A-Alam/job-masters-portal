# Threads & Multithreading

**Many flows of control inside one process**

Operating Systems · Processes & Threads

Note: Open with: "Your browser downloads a file, plays music and still scrolls smoothly. Is that one program or many?" One process, many threads. About 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. What a thread is; thread vs process
2. Benefits; concurrency vs parallelism
3. Amdahl's law (worked examples)
4. User vs kernel threads
5. Many-to-one, one-to-one, many-to-many
6. Pthreads code and threading issues

Note: Exam payoff: "thread vs process", "multithreading models" and an Amdahl numerical appear almost every year.

---

## What is a thread?

- Basic unit of **CPU utilisation**
- Private: **thread ID, PC, registers, stack**
- Shared with its process: **code, data, open files, signals**
- Called a **lightweight process**

```text
 | code | data | files |      <- shared
 | regs | regs | regs  |
 | stack| stack| stack |      <- per thread
```

Note: Draw single-threaded vs multithreaded side by side. Ask: "If threads share data, why must each have its own stack?" Each runs different function calls with different local variables.

---

## Thread vs process

| | Process | Thread |
|---|---|---|
| Role | owns resources | unit of scheduling |
| Address space | own | shared |
| Creation | costly (~30× on Solaris) | cheap |
| Context switch | costly (~5×) | cheap |
| Communication | IPC | shared variables |
| Isolation | strong | weak |

Note: Stress the trade-off: cheap sharing means one buggy thread can crash the whole process.

---

## Four benefits

1. **Responsiveness:** UI keeps working while a thread blocks
2. **Resource sharing:** memory shared by default
3. **Economy:** cheaper to create and switch
4. **Scalability:** threads run in parallel on cores

Note: Mnemonic R-R-E-S. Ask for a real example of each: GUI, browser tabs, web server, video encoder.

---

## Concurrency vs parallelism

```text
single core:  | T1 | T2 | T3 | T4 | T1 | T2 | ...
core 1:       | T1 | T3 | T1 | T3 | ...
core 2:       | T2 | T4 | T2 | T4 | ...
```

- Concurrency: several tasks **make progress**
- Parallelism: several tasks **run at the same instant**
- **Data** parallelism: same operation, split data
- **Task** parallelism: different operations

Note: Ask: "Can you have concurrency without parallelism?" Yes, on one core. The reverse is impossible.

---

## Amdahl's law

$$\text{speedup} \le \frac{1}{S + \dfrac{1-S}{N}}$$

- $S$ = serial fraction, $N$ = cores
- Max as $N \to \infty$: $1/S$
- Efficiency = speedup / $N$
- Time: $T_N = T_1\,(S + (1-S)/N)$

Note: The key message: the serial part caps the speed-up regardless of core count. Warn about plugging the parallel fraction into S.

---

## Worked example: 25 % serial

| Cores | Calculation | Speed-up | Efficiency |
|---|---|---|---|
| 2 | 1 / (0.25 + 0.375) | **1.6** | 0.80 |
| 4 | 1 / (0.25 + 0.1875) | **2.29** | 0.57 |
| 8 | 1 / (0.25 + 0.09375) | **2.91** | 0.36 |
| ∞ | 1 / 0.25 | **4** | → 0 |

Note: Let students compute the 2-core line themselves. Point out going from 4 to 8 cores adds only 0.62.

---

## Worked example: reverse problems

- 100 s, 90 % parallel, 10 cores: 10 + 9 = **19 s**, speed-up **5.26**
- Speed-up 4 on 8 cores: $P = \frac{1 - 1/4}{1 - 1/8} = \frac{6}{7}$ ≈ **85.7 %**
- 90 % parallel, speed-up 5: $0.2 = 0.1 + 0.9/N$ → **N = 9**
- 80 % parallel, speed-up 5: **impossible** (max = 5 only as N → ∞)

Note: Show the rearrangement on the board step by step. The "impossible" case is a favourite trick question.

---

## User vs kernel threads

| | User threads | Kernel threads |
|---|---|---|
| Managed by | library, user space | kernel |
| Switch cost | very low | higher |
| Blocking call | blocks **whole process** | only that thread |
| Multicore | no | yes |
| Example | GNU Portable Threads | Linux, Windows |

Note: Ask: "Why would anyone use user threads if a blocking call freezes everything?" Speed and portability; hence the models that map them onto kernel threads.

---

## Multithreading models

```text
many-to-one     one-to-one       many-to-many
U U U U         U U U U          U U U U U
 \ \ / /        | | | |           \|\ /|/
    K           K K K K            K K K
```

| | M:1 | 1:1 | M:N |
|---|---|---|---|
| Parallel | no | yes | yes |
| One blocks | all block | only it | only it |
| Example | Green threads | Linux, Windows | old Solaris, ThreadFiber |

Note: Mention two-level = many-to-many plus binding (IRIX, HP-UX, Tru64, Solaris 8). Modern language runtimes (Go, Java virtual threads) bring M:N back.

---

## Pthreads: summation

```c
int sum;
void *runner(void *p) {
    int up = atoi(p); sum = 0;
    for (int i = 1; i <= up; i++) sum += i;
    pthread_exit(0);
}
/* main */
pthread_create(&tid, &attr, runner, argv[1]);
pthread_join(tid, NULL);
printf("sum = %d\n", sum);
```

`./sum 10` → **sum = 55**

Note: Ask: "What could print if we removed pthread_join?" Possibly sum = 0, because main may read before the thread runs. Join makes it deterministic.

---

## Race condition

- Two threads × `counter++` 1,000,000 times
- No lock: 1110177, 1137950, 1047598 … (**nondeterministic**)
- With `pthread_mutex_lock`: **2000000** every run
- `counter++` = load, add, store: not atomic

Note: These are real runs from Linux. Use this to motivate the next topic, process synchronisation.

---

## fork() and threads

```c
pid = fork();
if (pid == 0) { create thread: value = 5; join;
                printf("CHILD: value = %d\n", value); }
else          { wait(NULL);
                printf("PARENT: value = %d\n", value); }
```

**CHILD: value = 5** · **PARENT: value = 0**

- POSIX `fork()` copies only the **calling thread**
- `exec()` replaces **all** threads

Note: Also the counting puzzle: fork; in child {fork; thread_create}; fork → 6 processes, 2 threads.

---

## Other threading issues

- **Cancellation:** asynchronous (immediate) vs **deferred** (default, safe)
- **Signals:** to one thread, all, some, or a designated one
- **Thread pools:** pre-created threads, bounded number
- **TLS:** per-thread data across calls
- **Implicit threading:** OpenMP, fork-join, GCD

Note: One line each is enough for viva. Thread pools link back to multithreaded socket servers.

---

## Exam patterns

- Define thread; **thread vs process**
- Four **benefits**
- **User vs kernel** threads
- **Three models** with figures and examples
- **Amdahl** speed-up / fraction / cores
- Pthreads **output**; fork + thread questions

Note: Remind: in Amdahl answers, write the formula, substitute, compute, and state the maximum 1/S.

---

## Summary

- Thread = ID + PC + registers + stack; shares code, data, files
- Benefits: responsiveness, sharing, economy, scalability
- Amdahl: speed-up ≤ 1/(S + (1−S)/N), max 1/S
- M:1 no parallelism · 1:1 Linux/Windows · M:N flexible
- `pthread_join` for determinism; mutex against races

**Exercise:** a program is 10 % serial. Speed-up on 4 cores? Maximum speed-up?

Note: Exercise answer: 1/(0.1 + 0.9/4) = 1/0.325 ≈ 3.08 (3.0769); maximum = 1/0.1 = 10. Efficiency on 4 cores ≈ 0.77.
