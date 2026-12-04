# Process State Diagram

> **In one line:** A process is always in exactly one state (New, Ready, Running, Waiting or Terminated in the five-state model), and the state diagram shows which events move it from one state to another; the operating system records that state, and everything else it needs to resume the process, in the Process Control Block (PCB).
>
> **বাংলায়:** একটা process যেকোনো মুহূর্তে ঠিক একটা অবস্থায় থাকে (New, Ready, Running, Waiting বা Terminated)। কোন ঘটনায় কোন অবস্থা থেকে কোন অবস্থায় যায় তা state diagram দেখায়, আর OS সেই অবস্থা ও process আবার চালানোর জন্য দরকারি সব তথ্য PCB-তে লিখে রাখে।

**Learning objectives.** After this lecture you can:

1. Distinguish a *program* from a *process* and draw the memory layout of a process.
2. Draw the **five-state** process diagram from memory and label every transition with the event that causes it.
3. Extend it to the **seven-state** model with *Ready/Suspend* and *Blocked/Suspend*, and explain why suspension exists.
4. Map the textbook states onto the **Linux** states (`R`, `S`, `D`, `T`, `Z`, `X`) shown by `ps`.
5. List the fields of a **Process Control Block** and explain how the PCB is used during a context switch.
6. Answer the classic exam traps: impossible transitions, "how many processes can be in state X", and which transitions are caused by the scheduler.

**Where it sits.** This is the first topic of *Process Management*. It needs the idea of interrupts and system calls from *OS structure*; it is used immediately by *Context switch & scheduling queues* (queues are just lists of PCBs in a given state), *Process creation (fork) & IPC* (the New and Terminated states, zombies), and *CPU scheduling* (the scheduler is the component that performs the Ready → Running transition).

## 1. Program versus process

A **program** is a *passive* entity: a file of instructions stored on disk (an executable such as `a.out`). A **process** is an *active* entity: a program **in execution**, together with a program counter that names the next instruction, a set of register values, open files and an address space. Silberschatz puts it simply: a program becomes a process when its executable file is loaded into memory.

Two processes may run the same program (two users running `vim`), yet they are separate processes with separate data, heap and stack.

The address space of a process is conventionally drawn like this:

```text
 max  +------------------+
      |      stack       |  function frames, local variables, return addresses
      |        |         |  (grows downward)
      |        v         |
      |                  |
      |        ^         |
      |        |         |
      |       heap       |  memory from malloc()/new (grows upward)
      +------------------+
      |       data       |  global and static variables (initialised + BSS)
      +------------------+
      |       text       |  program code (read-only, can be shared)
   0  +------------------+
```

> **Key idea:** A process = program code + current activity (PC, registers) + stack + data + heap + OS bookkeeping (the PCB).
>
> **বাংলায়:** Program হলো ডিস্কে রাখা নিষ্ক্রিয় ফাইল, আর process হলো চলমান program। একই program থেকে একাধিক process হতে পারে, প্রত্যেকের নিজস্ব stack, heap আর data থাকে।

## 2. Why a state model at all?

On a single CPU only one process can execute at a time. All the others are either waiting for their turn on the CPU or waiting for something else (a disk block, a key press, a network packet, a child to exit). The OS must know, for each process, *what it is waiting for*, so that it never dispatches a process that cannot use the CPU and never forgets a process that is ready.

The simplest model has **two states**: *Running* and *Not running*. It fails because a single "not running" queue mixes processes that are ready to run with processes that are blocked on I/O, so the dispatcher would have to scan past blocked processes. Splitting *Not running* into **Ready** and **Blocked (Waiting)**, and adding **New** and **Exit** for creation and cleanup, gives the five-state model.

> **বাংলায়:** শুধু Running/Not-running দিয়ে কাজ চলে না, কারণ যে process I/O-এর জন্য আটকে আছে আর যে CPU পেলেই চলতে পারে, দুটোকে আলাদা করা দরকার। তাই Ready আর Waiting আলাদা state।

## 3. The five-state model

### 3.1 The states

| State | Meaning (textbook wording, paraphrased) |
|---|---|
| **New** | The process is being created: PCB allocated, but it has not yet been admitted to the pool of executable processes (it may not be fully in memory). |
| **Ready** | The process has everything it needs except the CPU; it is waiting to be assigned to a processor. |
| **Running** | Its instructions are being executed on a CPU. |
| **Waiting** (Blocked) | It cannot continue until some event occurs: I/O completion, a signal, a semaphore, a child's exit, a timer. |
| **Terminated** (Exit) | It has finished execution (normally or abnormally); the OS still keeps some information until the parent collects it. |

Silberschatz uses *waiting*; Stallings and Tanenbaum use *blocked*. Both are accepted.

### 3.2 The diagram

```text
             admitted               interrupt / time-out                exit
  +-------+ ----------> +---------+ <-------------------- +-----------+ ------> +------------+
  |  NEW  |             |  READY  |                       |  RUNNING  |         | TERMINATED |
  +-------+             +---------+ --------------------> +-----------+         +------------+
                             ^         scheduler dispatch        |
                             |                                   |
                             | I/O or event         I/O or event |
                             | completion                   wait |
                             |          +-----------+            |
                             +--------- |  WAITING  | <----------+
                                        +-----------+
```

Read it as six labelled arrows. Memorise them as a table, because examiners ask "which event causes transition X → Y?".

| # | Transition | Cause | Who decides |
|---|---|---|---|
| 1 | New → Ready | **Admitted**: OS has resources (memory, PCB) and the degree of multiprogramming allows it | Long-term scheduler / OS |
| 2 | Ready → Running | **Dispatch**: scheduler picks this process | Short-term scheduler + dispatcher |
| 3 | Running → Ready | **Interrupt / time-quantum expiry / preemption** by a higher-priority process | OS (preemptive scheduling) |
| 4 | Running → Waiting | **I/O request or event wait**: `read()`, `wait()`, `sleep()`, semaphore `wait()` on 0 | Process itself (system call) |
| 5 | Waiting → Ready | **I/O completion or event occurs** (interrupt from device, signal) | OS (interrupt handler) |
| 6 | Running → Terminated | **Exit**: `exit()`, return from `main`, fatal error, killed | Process or OS |

### 3.3 Transitions that do **not** exist (favourite MCQ)

- **Waiting → Running.** When the event occurs the process goes to *Ready*; it must still be chosen by the scheduler. (Some textbooks mention that an OS *may* give it the CPU immediately, but the standard diagram has no such arrow.)
- **Ready → Waiting.** A ready process is not executing, so it cannot issue an I/O request.
- **New → Running.** A process must be admitted to Ready first.
- **Terminated → anything.** Exit is final.
- **Waiting → Terminated** is not in the basic diagram, although in real systems a blocked process can be killed (Stallings notes that a parent may terminate a child in any state; in the diagram this arrow is usually omitted).

> **Key idea:** The **only** way into *Running* is from *Ready*, by the dispatcher. The **only** transition the running process chooses voluntarily is to *Waiting* (or *Terminated*); being pushed back to *Ready* is involuntary (preemption).
>
> **বাংলায়:** Running-এ ঢোকার একটাই পথ: Ready থেকে dispatcher-এর মাধ্যমে। Waiting থেকে সরাসরি Running-এ যাওয়া যায় না, আগে Ready-তে যেতে হয়।

### 3.4 Preemptive versus non-preemptive in the diagram

Arrow 3 (Running → Ready) exists **only in preemptive** systems. In a purely non-preemptive (cooperative) system a running process leaves the CPU only by blocking (arrow 4) or exiting (arrow 6), or by voluntarily calling `yield()`. This links directly to the CPU-scheduling topic: scheduling decisions taken only at arrows 4 and 6 mean non-preemptive scheduling.

### 3.5 A narrated trace

A process runs `x = read(fd); y = f(x); printf(y); exit(0);` on a time-shared system:

1. `fork()` creates it → **New**; the OS allocates a PCB and admits it → **Ready**.
2. The scheduler dispatches it → **Running**. It calls `read()` on a disk file → **Waiting**.
3. The disk interrupt arrives; the handler marks it → **Ready**.
4. Dispatched again → **Running**. While computing `f(x)` its time quantum expires → **Ready**.
5. Dispatched → **Running**; `printf` writes to the terminal buffer (no block); `exit(0)` → **Terminated**.

Count of state changes: New→Ready (1), Ready→Running (3 times), Running→Waiting (1), Waiting→Ready (1), Running→Ready (1), Running→Terminated (1).

## 4. Counting questions: how many processes can be in each state?

Let there be $n$ processes in the system (all admitted) and $m$ CPUs, $n > m$.

| State | Minimum | Maximum |
|---|---|---|
| Running | 0 (all may be blocked; the CPU runs the idle task) | $m$ (one per CPU) |
| Ready | 0 | $n$ − (number running); $n - 1$ on a single CPU if one is running, $n$ if none runs only momentarily |
| Waiting | 0 | $n$ (all blocked on I/O, CPU idle) |

Single CPU, $n = 5$: at most **1** running, at most **4** ready while one is running, and at most **5** waiting. The trap answer "5 ready" is wrong while a process is running, and "at least 1 running" is wrong because every process may be blocked.

> **বাংলায়:** একটা CPU থাকলে একসাথে সর্বোচ্চ একটা process Running হতে পারে, কিন্তু Waiting-এ সবগুলোই থাকতে পারে। m টা CPU থাকলে Running সর্বোচ্চ m।

## 5. The seven-state model: suspended processes

### 5.1 Why suspend?

Main memory is limited. If every process in memory is blocked on slow I/O, the CPU sits idle even though other jobs are waiting outside memory. The OS can **swap out** (suspend) a whole process to disk to free memory and bring in another. Other reasons (Stallings): a user request (Ctrl-Z), a parent wanting to inspect or modify a child, timing (a periodic job waiting for its next period), or the OS suspending a suspected faulty process.

A suspended process is not immediately available for execution, regardless of whether it is waiting for an event.

### 5.2 Two new states

- **Blocked/Suspend** (Waiting/Suspended): on disk **and** waiting for an event.
- **Ready/Suspend**: on disk but would be ready if it were in memory.

### 5.3 The diagram

```text
                             +-------+
                             |  NEW  |
                             +-------+
          admit (memory short) /     \ admit
                              v       v
  +-----------------+  activate  +---------+  dispatch  +-----------+  exit  +------+
  |  READY/SUSPEND  | ---------> |  READY  | ---------> |  RUNNING  | -----> | EXIT |
  |    (on disk)    | <--------- |         | <--------- |           |        +------+
  +-----------------+  suspend   +---------+  time-out  +-----------+
           ^                          ^                       |
           | event occurs             | event occurs          | event wait
           |                          |                       v
  +-----------------+  suspend   +-----------+                |
  | BLOCKED/SUSPEND | <--------- |  BLOCKED  | <--------------+
  |    (on disk)    | ---------> |           |
  +-----------------+  activate  +-----------+
```

In an exam, draw the five-state diagram first, add the two suspend states on the left, then list the new transitions (a Running → Ready/Suspend arrow also exists but is rare and usually omitted):

| New transition | Cause |
|---|---|
| Blocked → Blocked/Suspend | Swap out a blocked process to free memory (most common suspension) |
| Blocked/Suspend → Ready/Suspend | The awaited event occurs while the process is still on disk |
| Ready/Suspend → Ready | **Activate**: swap in (memory available, or it has higher priority than processes in Ready) |
| Ready → Ready/Suspend | Swap out a ready process (only if no blocked process can be swapped, or to free a large block) |
| Blocked/Suspend → Blocked | Swap in a blocked process whose event is expected soon and which has high priority |
| New → Ready/Suspend | Admit a new process directly to disk when memory is short |
| Running → Ready/Suspend | Rare: a higher-priority process on Blocked/Suspend becomes ready and memory must be freed |

The component that moves processes between memory and disk is the **medium-term scheduler** (swapper). Swapping reduces the **degree of multiprogramming**; swapping back in increases it.

> **Key idea:** Suspend/activate is about **where** the process image is (memory vs disk); Ready/Blocked is about **whether it could run**. The seven-state model is the product of those two questions plus New, Running and Exit.
>
> **বাংলায়:** Suspend মানে process-টাকে memory থেকে disk-এ সরিয়ে রাখা (swap out)। Ready/Blocked প্রশ্নটা "চলতে পারবে কি না", আর suspend প্রশ্নটা "memory-তে আছে কি না"। এই কাজ করে medium-term scheduler।

## 6. Linux process states

Linux does not use the textbook names. The `state` field of `struct task_struct` holds one of these values; `ps` and `top` show a one-letter code.

| `ps` code | Kernel name | Textbook equivalent |
|---|---|---|
| `R` | `TASK_RUNNING` | **Running *or* Ready**: Linux does not distinguish them; a task on a run queue is "runnable" |
| `S` | `TASK_INTERRUPTIBLE` | Waiting; can be woken by the event **or by a signal** (most sleeping processes, e.g. waiting for keyboard input) |
| `D` | `TASK_UNINTERRUPTIBLE` | Waiting; **ignores signals**, wakes only when the event happens (typically disk I/O). Even `kill -9` waits. |
| `T` | `__TASK_STOPPED` | Stopped by `SIGSTOP`/`SIGTSTP` (Ctrl-Z); resumes on `SIGCONT`. Closest to *suspended* |
| `t` | `__TASK_TRACED` | Stopped by a debugger (`ptrace`) |
| `Z` | `EXIT_ZOMBIE` | Terminated, but the parent has not yet called `wait()`; PCB kept for the exit status |
| `X` | `EXIT_DEAD` | Final state while being removed; almost never seen |

Linux-style diagram:

```text
                          fork()
                            |
                            v
    +-------------> [ R: runnable, on run queue ] <------------------------+
    |                   |                ^                                  |
    | wake_up()         | schedule()     | preempted / time slice used      | SIGCONT
    | (event occurs;    v                |                                  |
    |  a signal also [ R: executing on a CPU ] --- SIGSTOP / Ctrl-Z ---> [ T: stopped ]
    |  wakes S)          |              |
    |     waits on event |              | exit()
    |                    v              v
    +------ [ S: interruptible   ]   [ Z: zombie ] --- parent calls wait() ---> [ X: dead ]
    +------ [ D: uninterruptible ]
```

Two Linux facts that examiners like:

1. Linux merges *Ready* and *Running* into one state, `TASK_RUNNING`; which one is actually on a CPU is recorded by the scheduler (`rq->curr`), not by the state field.
2. The kernel represents both processes and threads as `task_struct`; the PCB is therefore called the **process descriptor**.

Try it: `ps -eo pid,ppid,stat,cmd` lists states; `Ss` means interruptible sleep and session leader, `R+` means running in the foreground process group.

> **বাংলায়:** Linux-এ Ready আর Running দুটোই `R` (TASK_RUNNING)। ঘুমন্ত process দুই রকম: `S` (signal দিয়ে জাগানো যায়) আর `D` (signal কাজ করে না, সাধারণত disk I/O)। `Z` হলো zombie, যার parent এখনো `wait()` করেনি।

## 7. Process Control Block (PCB)

### 7.1 Definition

The **Process Control Block** (also *task control block*, *process descriptor*) is the kernel data structure that represents one process. It holds everything the OS needs to manage the process and, crucially, to **stop it and later resume it exactly where it left off**. The PCB is kept in **kernel memory**, protected from user access.

### 7.2 Fields (Silberschatz grouping, extended with Stallings)

| Group | Typical fields |
|---|---|
| **Identification** | Process ID (PID), parent PID (PPID), user ID / group ID |
| **Process state** | New, Ready, Running, Waiting, Terminated (plus suspend flags) |
| **CPU context** (processor state) | **Program counter**, general-purpose registers, stack pointer, status word / flags (PSW), condition codes |
| **CPU-scheduling information** | Priority, pointers to scheduling queues, time quantum left, accumulated CPU time, other scheduler parameters |
| **Memory-management information** | Base and limit registers, or page-table / segment-table pointer, (Linux: `mm_struct`) |
| **Accounting information** | CPU time used, real time since start, time limits, job or account numbers |
| **I/O status information** | List of open files (file-descriptor table), I/O devices allocated, pending I/O requests |
| **Inter-process links** | Pointer to parent, list of children, siblings; signal handlers and pending signals; IPC message queues |

```text
  +-----------------------------+
  | pointer (next PCB in queue) |
  | process state               |
  | process number (PID)        |
  | program counter             |
  | registers                   |
  | memory limits / page table  |
  | list of open files          |
  | priority, scheduling info   |
  | accounting info             |
  | ...                         |
  +-----------------------------+
```

### 7.3 How the PCB is used

- **Queues are lists of PCBs.** The ready queue is a linked list of the PCBs in state Ready; each device has a queue of PCBs waiting for it. Changing state usually means *moving the PCB to another queue*.
- **Context switch.** On an interrupt, the kernel saves the running process's CPU context into **its** PCB, then loads the context of the next process from **that** PCB (details in the next topic).
- **Creation and termination.** `fork()` allocates and fills a PCB (state New); after `exit()` most resources are freed, but the PCB (with exit status) stays until the parent calls `wait()`. That leftover PCB *is* the zombie.
- **Process table.** The OS keeps all PCBs in a **process table** (an array or a list; Linux uses a doubly-linked list of `task_struct` plus a PID hash table).

In Linux the PCB is `struct task_struct` (in `<linux/sched.h>`); a few of its fields:

```c
long             state;          /* -1 unrunnable, 0 runnable, >0 stopped/sleeping (older kernels) */
struct sched_entity se;          /* scheduling information (CFS) */
pid_t            pid;            /* process identifier */
struct task_struct *parent;      /* this process's parent */
struct list_head children;       /* this process's children */
struct files_struct *files;      /* list of open files */
struct mm_struct *mm;            /* address space of this process */
```

> **Key idea:** The PCB is the process from the kernel's point of view. Losing the PCB means losing the process; saving and restoring the CPU context in the PCB is what makes multitasking invisible to the program.
>
> **বাংলায়:** PCB হলো kernel-এর কাছে process-এর "পরিচয়পত্র"। PID, state, program counter, register, memory info, open file, priority সব এতে থাকে। Context switch-এর সময় register-এর মান এখানেই সেভ ও রিস্টোর হয়।

### 7.4 PCB versus TCB

With threads, each thread needs its own PC, registers, stack pointer and state, kept in a **Thread Control Block (TCB)**. The shared items (address space, open files) remain in the PCB. So the per-thread state is small, which is why a thread switch is cheaper than a process switch.

## 8. Exam variants you must be able to solve

| Asked | How to answer |
|---|---|
| "Draw the process state diagram and explain each transition" (8–10 marks) | Five-state ASCII-style figure, all six arrows labelled, a transition table, one line on preemption |
| "Draw the state diagram with suspend states" | Five-state plus Ready/Suspend and Blocked/Suspend; list the seven new transitions; mention the medium-term scheduler |
| "Which transition is not possible?" | Waiting → Running, Ready → Waiting, New → Running |
| "Which transition is caused by the scheduler/dispatcher?" | Ready → Running (dispatch); Running → Ready on time-out is caused by the timer interrupt + scheduler |
| "Which transition is initiated by the process itself?" | Running → Waiting (system call), Running → Terminated (`exit`) |
| "n processes, one CPU: max in ready / running / blocked" | Section 4 table |
| "What is a PCB? List its contents" | Definition + grouped table; say it is in kernel memory and used for context switches |
| "Linux states: what is the D state? Why can't you kill it?" | Uninterruptible sleep; it does not respond to signals until the I/O completes |
| "Difference between a program and a process" | Passive vs active; one program, many processes; process has PC, stack, PCB |

### A typical 10-mark model structure

1. Definition of process and state (1 mark).
2. Diagram (3 marks): five boxes, six labelled arrows.
3. Explanation of each state (3 marks).
4. Explanation of each transition with an example event (3 marks).

## 9. Common mistakes

- Drawing an arrow from **Waiting directly to Running**.
- Labelling Running → Ready as "I/O complete" (that label belongs to Waiting → Ready).
- Saying a process in *New* is already in the ready queue.
- Writing that the **PCB is stored in the process's own address space** (it is in kernel space).
- Forgetting that Running → Ready exists only with **preemption**.
- Confusing *suspended* (swapped to disk) with *blocked* (waiting for an event in memory).
- Stating that Linux has separate Ready and Running states.
- Claiming a zombie still uses CPU or memory for its code: it holds only its PCB / exit status and a PID.

## 10. Viva quick answers

- **Process vs program?** Program = passive file on disk; process = program in execution with PC, registers, stack, heap and a PCB.
- **Name the five states.** New, Ready, Running, Waiting (Blocked), Terminated.
- **Can a process go from Waiting to Running?** No, it goes to Ready and waits for the dispatcher.
- **What causes Running → Ready?** A timer interrupt (quantum expiry) or preemption by a higher-priority process.
- **What is a PCB?** The kernel data structure representing a process: state, PID, PC, registers, scheduling, memory, accounting and I/O info.
- **Where is the PCB kept?** In kernel memory, in the process table; queues link PCBs together.
- **Why the suspend states?** To swap blocked or low-priority processes to disk and free memory for others; done by the medium-term scheduler.
- **Linux state for a ready process?** `R` (`TASK_RUNNING`), the same as for a running one.
- **What is state `D`?** Uninterruptible sleep, usually waiting for disk I/O; signals are not delivered until it wakes.
- **What is a zombie?** A terminated process whose parent has not yet collected its exit status with `wait()`.
- **How many processes can be running on a quad-core CPU?** At most four at any instant.
- **Linux name for the PCB?** `task_struct` (process descriptor).

## Summary

- A **process** is a program in execution; its address space has text, data, heap and stack.
- **Five states:** New, Ready, Running, Waiting, Terminated; **six transitions:** admit, dispatch, interrupt/time-out, I/O-or-event wait, I/O-or-event completion, exit.
- **No arrow** from Waiting to Running, Ready to Waiting, or New to Running.
- **Seven-state model** adds Ready/Suspend and Blocked/Suspend; swapping is done by the **medium-term scheduler**.
- **Linux:** `R` (ready or running), `S`, `D`, `T`, `t`, `Z`, `X`; the PCB is `task_struct`.
- The **PCB** holds identification, state, CPU context, scheduling, memory, accounting and I/O information; queues are lists of PCBs; context switches save to and load from PCBs.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Processes" (Process concept, Process state, PCB); Stallings, *Operating Systems: Internals and Design Principles*, "Process Description and Control" (five-state and suspend models); Tanenbaum & Bos, *Modern Operating Systems*, "Processes" (process states).
