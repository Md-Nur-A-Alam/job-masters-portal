# Process Creation (fork) & IPC

> **In one line:** In UNIX a process creates a child with `fork()`, which returns 0 in the child and the child's PID in the parent, usually followed by `exec()` to load a new program and `wait()` to collect the child's exit status; cooperating processes then exchange data through **shared memory** or **message passing** (pipes, message queues, sockets).
>
> **বাংলায়:** UNIX-এ `fork()` দিয়ে নতুন child process তৈরি হয়: child-এ এটা 0 ফেরত দেয়, parent-এ child-এর PID। এরপর সাধারণত `exec()` দিয়ে নতুন program লোড করা হয় আর parent `wait()` দিয়ে child-এর শেষ হওয়ার খবর নেয়। আলাদা process-গুলো তথ্য আদানপ্রদান করে shared memory অথবা message passing (pipe, message queue, socket) দিয়ে।

**Learning objectives.** After this lecture you can:

1. Describe parent/child relationships, the process tree, and the resource-sharing and execution options at creation.
2. Use `fork()`, the `exec()` family, `wait()`/`waitpid()` and `exit()` correctly, and predict the output of a program that uses them.
3. Explain **zombie** and **orphan** processes and how each is cleaned up.
4. **Count** processes and printed lines for any `fork()` puzzle (sequential forks, loops, `&&`/`||`, `if`, `break`, buffered `printf`).
5. Compare the two IPC models, **shared memory** and **message passing**, and the design choices of message passing (naming, synchronisation, buffering).
6. Write the **bounded-buffer producer-consumer** solution with shared memory and a parent-child **pipe** program.

**Where it sits.** It continues *Process state diagram* (the New and Terminated states, zombies in Linux state `Z`) and *Context switch & scheduling queues*. The producer-consumer problem returns in *Process synchronisation* (race conditions, semaphores), and threads are the lightweight alternative covered in *Threads*.

## 1. Process creation in general

A process may create new processes during execution. The creator is the **parent**, the new processes are its **children**, and so on, forming a **process tree**. Each process is identified by a unique integer **process identifier (PID)**.

```text
                    systemd (pid 1)
                   /       |        \
           logind      sshd (pid 812)   kthreadd (pid 2)
                           |
                      sshd (pid 3610)
                           |
                      bash (pid 3611)
                       /         \
                 ps (pid 4005)  vim (pid 4012)
```

On Linux the first user process is `init`/`systemd` with **PID 1**; `pstree -p` shows the tree.

Three design choices at creation (Silberschatz):

| Choice | Options |
|---|---|
| **Resource sharing** | Parent and child share all resources; child shares a subset; or they share none |
| **Execution** | Parent continues concurrently with the child; or parent **waits** until some/all children terminate |
| **Address space** | Child is a **duplicate** of the parent (same program and data: UNIX `fork()`); or child has a **new program** loaded into it (Windows `CreateProcess()`, UNIX `exec()`) |

> **বাংলায়:** যে process নতুন process বানায় সে parent, নতুনটা child। Child parent-এর কপি হতে পারে (UNIX `fork()`) বা সরাসরি নতুন program চালাতে পারে (Windows `CreateProcess()`)। Parent চাইলে একসাথে চলতে পারে বা child শেষ হওয়া পর্যন্ত অপেক্ষা করতে পারে।

## 2. The UNIX system calls

| Call | What it does | Returns |
|---|---|---|
| `pid_t fork(void)` | Creates a child that is a copy of the caller; both continue from the instruction after `fork()` | **0** in the child, **child's PID (> 0)** in the parent, **−1** on failure (no child created) |
| `exec` family (`execl`, `execlp`, `execv`, `execvp`, `execve`…) | Replaces the current process image with a new program; PID unchanged; open files stay open unless close-on-exec | Does **not return** on success; −1 on error |
| `pid_t wait(int *status)` | Blocks until **any** child terminates; reaps it | PID of the terminated child, −1 if no children |
| `pid_t waitpid(pid, &status, options)` | Waits for a **specific** child; `WNOHANG` makes it non-blocking | PID, 0 (WNOHANG, still running), or −1 |
| `void exit(int status)` | Terminates the caller; flushes stdio buffers, closes files, status goes to parent | never returns |
| `getpid()` / `getppid()` | Own PID / parent's PID | — |

### 2.1 What the child inherits from `fork()`

The child gets a **copy** of the parent's address space (text, data, heap, stack), the same open file descriptors (sharing the file offset), signal handlers, current directory, environment and user IDs. It differs in its **PID**, its **PPID**, and the return value of `fork()`; it does not inherit pending signals, timers or file locks.

Modern kernels implement the copy lazily with **copy-on-write (COW)**: parent and child share the physical pages, marked read-only; a page is duplicated only when one of them writes to it. This makes `fork()` followed by `exec()` cheap. `vfork()` is an older variant in which the child borrows the parent's address space and the parent is suspended until the child calls `exec()` or `_exit()`.

### 2.2 The basic program

```c
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) {                     /* error */
        perror("fork");
        exit(1);
    } else if (pid == 0) {             /* child */
        printf("Child: my pid=%d, parent=%d\n", getpid(), getppid());
    } else {                           /* parent */
        wait(NULL);                    /* wait for the child */
        printf("Parent: created child %d\n", pid);
    }
    return 0;
}
```

Output (PIDs vary): the child's line is **always first**, because the parent blocks in `wait()` until the child has exited.

```text
Child: my pid=4321, parent=4320
Parent: created child 4321
```

Without `wait()`, the order of the two lines is **not determined**: it depends on the scheduler.

### 2.3 Separate copies of variables

```c
int x = 10;
int main(void) {
    if (fork() == 0) {
        x += 5;
        printf("child x = %d\n", x);
    } else {
        wait(NULL);
        x -= 5;
        printf("parent x = %d\n", x);
    }
    return 0;
}
```

Output: `child x = 15` then `parent x = 5`. Each process changes its **own copy** of `x`; changes are not visible to the other. The *virtual address* `&x` printed in both is identical, but after the write it maps to different physical frames (COW). This is a classic trap: "global variables are shared between parent and child" is **false**.

### 2.4 fork + exec + wait: how a shell runs a command

```c
pid_t pid = fork();
if (pid == 0) {
    execlp("/bin/ls", "ls", "-l", NULL);   /* child becomes ls */
    perror("exec failed");                 /* reached only if exec fails */
    exit(1);
} else {
    int status;
    waitpid(pid, &status, 0);
    if (WIFEXITED(status))
        printf("ls finished with code %d\n", WEXITSTATUS(status));
}
```

Any statement after a **successful** `exec` in the child never runs. In a question like "how many times is X printed?" where X follows `execlp(...)` in the child, count only the parent's copy (assuming `exec` succeeds).

> **Key idea:** `fork()` = **clone** the caller; `exec()` = **replace** the program inside the same process; `wait()` = **reap** a child. A shell does all three for every command.
>
> **বাংলায়:** `fork()` হুবহু কপি বানায়, `exec()` সেই process-এর ভেতরের program বদলে দেয় (PID একই থাকে), আর `wait()` দিয়ে parent child-এর exit status নিয়ে তাকে পুরোপুরি মুছে ফেলে।

## 3. Process termination, zombies and orphans

A process terminates when it calls `exit()` (or returns from `main`), or abnormally (a signal such as `SIGSEGV` or `SIGKILL`). Its resources (memory, open files, I/O buffers) are released by the OS. A parent may terminate a child (`kill()`) because the child exceeded its resources, its task is no longer needed, or the parent itself is exiting and the OS does not allow orphans (**cascading termination**, used by some systems such as VMS).

### 3.1 Zombie

A **zombie** (defunct) process has terminated, but its parent has **not yet called `wait()`**. The kernel keeps its process-table entry (PID, exit status, resource usage) so that the parent can collect it. Every process is a zombie briefly; it becomes a problem when a long-running parent never waits, because zombies consume PIDs and process-table slots.

```c
int main(void) {
    if (fork() == 0) exit(0);     /* child ends at once */
    sleep(30);                     /* parent does not wait: child is a zombie for 30 s */
    return 0;
}
/* ps -l during the sleep shows the child with state Z and <defunct> */
```

Fixes: call `wait()`/`waitpid()`; handle `SIGCHLD` and call `waitpid(-1, NULL, WNOHANG)` in a loop; or set `SIGCHLD` to `SIG_IGN` (children are then reaped automatically on Linux). Killing a zombie with `kill -9` does nothing: it is already dead. Killing its **parent** makes it an orphan, which `init` adopts and reaps.

### 3.2 Orphan

An **orphan** is a process whose **parent terminated first** while it was still running. UNIX/Linux reparents orphans to `init`/`systemd` (PID 1) or to a designated *subreaper*, which periodically calls `wait()`, so orphans do not stay zombies.

```c
int main(void) {
    if (fork() == 0) {
        sleep(2);                                        /* parent is gone by now */
        printf("orphan: my parent is %d\n", getppid());  /* 1 (or a subreaper's PID) */
    }
    return 0;                                            /* parent exits immediately */
}
```

| | Zombie | Orphan |
|---|---|---|
| Who died? | The **child** (finished) | The **parent** |
| Still running? | No, only a process-table entry remains | Yes |
| Cause | Parent has not called `wait()` | Parent exited first |
| Resolved by | Parent's `wait()`, or `init` after the parent dies | Adoption by `init` (PID 1) |
| `ps` state | `Z` (`<defunct>`) | Normal (`S`, `R`…), PPID = 1 |

> **বাংলায়:** Zombie: child মারা গেছে কিন্তু parent এখনো `wait()` করেনি, তাই PCB রয়ে গেছে। Orphan: parent আগে মারা গেছে কিন্তু child এখনো চলছে; তখন `init` (PID 1) তাকে দত্তক নেয়।

## 4. Counting `fork()` output: the method

Exam questions ask "how many processes are created?" or "how many times is X printed?". Use these rules.

1. After `fork()`, **both** processes continue from the **next instruction**, with the same values of all variables (including loop counters).
2. **n sequential, unconditional forks** produce $2^n$ processes in total, i.e. $2^n - 1$ **new** (child) processes.
3. Draw a **tree**: each fork splits every process that reaches it into two.
4. For `&&` and `||`, use **short-circuit evaluation**: in the child, `fork()` returns 0 (false); in the parent it returns a positive PID (true). `A && B` evaluates B only if A is true; `A || B` evaluates B only if A is false. `&&` binds tighter than `||`.
5. **Count prints** by counting how many processes execute the print statement, and how many times each does.
6. Watch for **stdio buffering**: `printf` output not yet flushed is copied into the child's buffer and printed twice.

All counts in this section were checked with a script that enumerates every process as a distinct sequence of `fork()` return values.

### 4.1 Sequential forks

```c
fork(); fork(); fork();
printf("hello\n");
```

```text
                      P
          fork1:   /     \
                  P       C1
        fork2:  /   \    /   \
               P    C2  C1    C3
     fork3:   / \   / \  / \   / \
             P  C4 C2 C5 C1 C6 C3 C7      -> 8 processes
```

**8** processes, **7** created, `hello` printed **8** times.

### 4.2 Fork in a loop

```c
for (int i = 0; i < n; i++)
    fork();
printf("hi\n");
```

Total processes $2^n$: $n = 3 \Rightarrow 8$, $n = 4 \Rightarrow 16$ (15 created).

**Print inside the loop:**

```c
for (int i = 0; i < 3; i++) {
    fork();
    printf("x\n");
}
```

In iteration $i$ (starting at 0) there are $2^{i+1}$ processes after the fork, and each prints once: $2 + 4 + 8 = 14$ lines. In general $\sum_{i=1}^{n} 2^i = 2^{n+1} - 2$. For $n = 2$: **6** lines.

### 4.3 Logical operators

| Code (followed by one `printf("A\n")`) | Processes (= prints) | Why |
|---|---|---|
| `fork() && fork();` | **3** | child of 1st fork gets 0 → stops; parent forks again |
| `fork() \|\| fork();` | **3** | parent gets >0 → stops; child forks again |
| `fork() && fork() && fork();` | **4** | only the original parent reaches each next fork |
| `fork() \|\| fork() && fork();` = `fork() \|\| (fork() && fork())` | **4** | `&&` binds tighter; see trace below |
| `fork() && fork() \|\| fork();` = `(fork() && fork()) \|\| fork()` | **5** | the classic; trace below |
| `(fork() \|\| fork()) && fork();` | **5** | |
| `fork(); fork() && fork() \|\| fork(); fork();` | **20** | 2 × 5 × 2 |

**Trace of `fork() && fork() || fork()`** (parse: `(fork() && fork()) || fork()`):

```text
P0: fork#1 -> creates C1.  In P0 fork#1 > 0 (true) -> evaluate fork#2
      P0: fork#2 -> creates C2. In P0 fork#2 > 0 -> (true && true) = true -> || skips fork#3. Done.
      C2: fork#2 = 0 -> (true && false) = false -> evaluate fork#3 -> creates C3. Done.
C1: fork#1 = 0 (false) -> && short-circuits -> left side false -> evaluate fork#3 -> creates C4.

Processes: P0, C1, C2, C3, C4 = 5   (4 created)
```

**Trace of `fork() || fork() && fork()`** (parse: `fork() || (fork() && fork())`):

```text
P0: fork#1 > 0 (true) -> || short-circuits. Done.
C1: fork#1 = 0 -> evaluate (fork#2 && fork#3)
      C1: fork#2 > 0 -> evaluate fork#3 -> creates C3.
      C2: fork#2 = 0 -> && short-circuits.
Processes: P0, C1, C2, C3 = 4
```

### 4.4 Conditionals and `break`

| Code (then `printf("A\n")`) | Processes | Reason |
|---|---|---|
| `if (fork() == 0) fork();` | **3** | only the child forks again |
| `if (fork()) fork();` | **3** | only the parent forks again |
| `if (fork() && fork()) fork();` | **4** | only the original parent passes the condition |
| `fork(); if (fork() == 0) fork();` | **6** | 2 processes × 3 |
| `for (i=0;i<3;i++) if (fork()==0) break;` | **4** | each child leaves the loop; the parent makes 3 children (a "fan") |
| `for (i=0;i<3;i++) if (fork()>0) break;` | **4** | each parent leaves; a **chain** P → C1 → C2 → C3 |

Generalisation: with the `break` patterns, $n$ iterations give $n + 1$ processes, not $2^n$.

**Which branch prints?**

```c
fork(); fork();
if (fork() == 0) printf("C\n");
else             printf("P\n");
```

Four processes reach the third fork; each produces one child. So `C` is printed **4** times and `P` **4** times (8 lines).

### 4.5 The buffering trap

`printf` writes into a user-space buffer. When stdout is a **terminal** it is **line-buffered** (flushed at `\n`); when redirected to a **file or pipe** it is **fully buffered** (flushed when full or at `exit`). `fork()` copies the unflushed buffer into the child.

| Code | Output to terminal | Output redirected to a file |
|---|---|---|
| `printf("hello"); fork(); printf("\n");` | `hello` **twice** | `hello` twice |
| `printf("hello\n"); fork();` | `hello` **once** | `hello` **twice** |
| `for(i=0;i<2;i++){ fork(); printf("-"); }` | **8** dashes | 8 dashes |
| same with `printf("-\n")` | **6** lines | 8 lines |
| `for(i=0;i<3;i++){ fork(); printf("-"); }` | **24** dashes | 24 dashes |

Why 8 dashes: 4 processes finally exist, and each one's buffer holds two dashes when it exits (the dash printed in iteration 0 is still in the buffer that the iteration-1 child copies). With `\n` on a terminal each dash is flushed immediately, so only $2 + 4 = 6$ are printed. Calling `fflush(stdout)` before `fork()`, or using `write()`, removes the trap.

> **Key idea:** Count processes with a tree and short-circuit rules; count output by asking "which processes execute this print, and what is in their buffer when they exit?"
>
> **বাংলায়:** n বার fork করলে মোট 2ⁿ process। `&&`/`||`-এ child-এ fork() মানে 0 (false), parent-এ positive (true), তাই short-circuit দেখে গুনতে হবে। `\n` ছাড়া printf করলে buffer child-এ কপি হয়, তাই লেখা দুবার ছাপা হয়।

## 5. Interprocess communication (IPC)

Processes are **independent** if they cannot affect or be affected by other processes, and **cooperating** if they can (any process that shares data with others is cooperating). Reasons for cooperation (Silberschatz):

1. **Information sharing** (several users or apps using the same file or data).
2. **Computation speed-up** (split a task into subtasks that run in parallel on multiple cores).
3. **Modularity** (build the system as separate processes or threads).
4. **Convenience** (a user editing, compiling and printing at the same time).

Cooperating processes need an **IPC mechanism**. There are two fundamental models.

```text
        (a) Shared memory                        (b) Message passing

     +----------------+                       +-------------+
     |   process A    |                       |  process A  | --- send(M) ---+
     +----------------+                       +-------------+                |
     | shared region  | <- A and B both       +-------------+                v
     |                |    read/write it      |  process B  |        +---------------+
     +----------------+                       +-------------+        |    kernel     |
     |   process B    |                             ^                | message queue |
     +----------------+                             +-- receive(M) --|  M  M  M      |
     |     kernel     |                                              +---------------+
     +----------------+
```

| Aspect | Shared memory | Message passing |
|---|---|---|
| How | Processes map a common memory region and read/write it directly | Processes exchange messages via `send()` / `receive()` through the kernel |
| Kernel involvement | Only to **set up** the region; afterwards none | **Every** message is a system call |
| Speed | **Faster** (memory speed) | Slower (copying, system calls) |
| Synchronisation | **Programmer's job** (semaphores, mutexes) | Provided by the mechanism (blocking send/receive) |
| Data size | Large amounts | Small amounts work best |
| Distributed systems | Hard (needs distributed shared memory) | **Natural** (sockets, RPC across machines) |
| Conflicts | Race conditions possible | No shared data to protect |
| Multicore note | Can suffer cache-coherency traffic | May perform better on many-core systems |
| Examples | POSIX `shm_open` + `mmap`, System V `shmget`/`shmat` | Pipes, FIFOs, message queues (`msgsnd`/`msgrcv`, POSIX `mq_send`), sockets, Mach ports |

> **বাংলায়:** Shared memory-তে দুই process একই memory অংশ সরাসরি পড়ে-লেখে, তাই দ্রুত, কিন্তু synchronization নিজে করতে হয়। Message passing-এ প্রতিটা message kernel-এর মাধ্যমে যায়, তাই ধীর, কিন্তু সহজ, ছোট ডেটার জন্য ভালো আর আলাদা কম্পিউটারের মধ্যেও কাজ করে।

## 6. Shared memory and the producer-consumer problem

The **producer-consumer** problem is the standard paradigm for cooperating processes: a producer creates items that a consumer uses (a compiler produces assembly code consumed by the assembler; a web server produces pages consumed by a browser). They share a **buffer**:

- **Unbounded buffer:** producer never waits; consumer waits when empty.
- **Bounded buffer:** fixed size; consumer waits when empty, producer waits when full.

### 6.1 Bounded buffer with `in` and `out` (Silberschatz)

The shared buffer is a circular array with two indices: `in` = next free slot, `out` = first full slot.

```c
#define BUFFER_SIZE 10
typedef struct { /* ... */ } item;
item buffer[BUFFER_SIZE];          /* shared */
int in = 0, out = 0;               /* shared */

/* Producer */
item next_produced;
while (true) {
    /* produce an item in next_produced */
    while (((in + 1) % BUFFER_SIZE) == out)
        ;                          /* buffer full: busy-wait */
    buffer[in] = next_produced;
    in = (in + 1) % BUFFER_SIZE;
}

/* Consumer */
item next_consumed;
while (true) {
    while (in == out)
        ;                          /* buffer empty: busy-wait */
    next_consumed = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    /* consume the item in next_consumed */
}
```

```text
 index:   0   1   2   3   4   5   6   7   8   9
        +---+---+---+---+---+---+---+---+---+---+
        |   |   |   |   | X | X | X |   |   |   |      out = 4, in = 7  -> 3 items
        +---+---+---+---+---+---+---+---+---+---+
                          ^           ^
                         out          in
```

Facts examiners test:

- **Empty** when `in == out`; **full** when `(in + 1) % BUFFER_SIZE == out`.
- It can hold at most **BUFFER_SIZE − 1** items (9 for size 10): one slot is sacrificed so that "full" and "empty" are distinguishable.
- Number of items = `(in − out + BUFFER_SIZE) % BUFFER_SIZE`. For size 10: `in = 3, out = 7` → **6** items; `in = 7, out = 3` → **4**; `in = 6, out = 7` → **9** (full).
- Each index is written by only one side (`in` by the producer, `out` by the consumer), so this version has **no race condition** on the indices, but it wastes CPU by busy-waiting.

### 6.2 The counter version and its race condition

To use all `BUFFER_SIZE` slots, add a shared `counter`: the producer does `counter++`, the consumer does `counter--`. Each statement compiles to load–modify–store:

```text
producer: r1 = counter; r1 = r1 + 1; counter = r1
consumer: r2 = counter; r2 = r2 - 1; counter = r2
```

With `counter = 5`, the interleaving `r1=5, r1=6, r2=5, r2=4, counter=6, counter=4` leaves **4** (or 6 with the last two stores swapped) instead of the correct 5. This is a **race condition**, which motivates the critical-section problem and semaphores (next topics).

### 6.3 POSIX shared memory (sketch)

```c
/* producer */
int fd = shm_open("/OS", O_CREAT | O_RDWR, 0666);   /* create object */
ftruncate(fd, 4096);                                  /* set size */
char *ptr = mmap(0, 4096, PROT_WRITE, MAP_SHARED, fd, 0);
sprintf(ptr, "Hello");                                /* write directly */

/* consumer */
int fd = shm_open("/OS", O_RDONLY, 0666);
char *ptr = mmap(0, 4096, PROT_READ, MAP_SHARED, fd, 0);
printf("%s\n", ptr);                                  /* prints Hello */
shm_unlink("/OS");                                    /* remove object */
```

> **বাংলায়:** Bounded buffer-এ `in == out` মানে খালি, `(in+1) % N == out` মানে পূর্ণ, তাই সর্বোচ্চ N−1 টা item রাখা যায়। Shared counter ব্যবহার করলে `counter++` আর `counter--` একসাথে চললে race condition হয়।

## 7. Message passing in depth

A message-passing facility provides at least `send(message)` and `receive(message)`. If P and Q want to communicate they need a **communication link**. Three design issues:

### 7.1 Naming: direct or indirect

| | Direct communication | Indirect communication |
|---|---|---|
| Primitives | `send(P, msg)`, `receive(Q, msg)` (symmetric); or `receive(id, msg)` from any sender (asymmetric) | `send(A, msg)`, `receive(A, msg)` where A is a **mailbox (port)** |
| Link | Established automatically; exactly one link per pair; between exactly two processes | Exists only if processes share a mailbox; a link may join **more than two** processes; a pair may have several links |
| Drawback | Hard-coded identities: changing a PID means changing all references | Needs mailbox management (create, delete, ownership) |

If P1 sends to mailbox A and both P2 and P3 call `receive(A)`, who gets it? Options: allow a link with at most two processes; allow at most one `receive` at a time; or let the system choose arbitrarily (e.g. round robin) and tell the sender.

### 7.2 Synchronisation: blocking or non-blocking

- **Blocking send:** sender blocks until the message is received (by the process or the mailbox).
- **Non-blocking send:** sender sends and continues.
- **Blocking receive:** receiver blocks until a message is available.
- **Non-blocking receive:** receiver gets a valid message or null.

Blocking send + blocking receive = a **rendezvous**. With it the producer-consumer problem becomes trivial: the producer calls `send(next_produced)` and the consumer `receive(next_consumed)`.

### 7.3 Buffering: capacity of the link's queue

| Capacity | Behaviour |
|---|---|
| **Zero capacity** | No messages wait; the sender must block until the receiver takes the message (rendezvous). "No buffering". |
| **Bounded capacity** (*n* messages) | Sender continues while the queue is not full; blocks when it is full. |
| **Unbounded capacity** | Sender never blocks. |

Bounded and unbounded capacity are called **automatic buffering**.

## 8. Pipes

A **pipe** is a conduit that lets two processes communicate; it was one of the first IPC mechanisms in UNIX.

### 8.1 Ordinary (anonymous) pipes

- Created with `int pipe(int fd[2])`: **`fd[0]` is the read end, `fd[1]` the write end** (like standard input 0 and standard output 1).
- **Unidirectional** (one-way); for two-way communication use two pipes.
- Exist only while the processes use them; usable only between **related** processes (parent-child), because the child inherits the descriptors through `fork()`.
- Windows calls them *anonymous pipes*.
- `read()` on an empty pipe blocks; once all write ends are closed, `read()` returns **0** (end of file). Writing to a pipe with no reader raises `SIGPIPE`.

```c
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    int fd[2];
    char buf[32];
    pipe(fd);                                  /* fd[0] read, fd[1] write */
    if (fork() == 0) {                         /* child: reader */
        close(fd[1]);                          /* close unused write end */
        int n = read(fd[0], buf, sizeof buf - 1);
        buf[n] = '\0';
        printf("child read: %s\n", buf);
        close(fd[0]);
    } else {                                   /* parent: writer */
        close(fd[0]);                          /* close unused read end */
        write(fd[1], "Greetings", strlen("Greetings"));
        close(fd[1]);                          /* reader will see EOF */
        wait(NULL);
    }
    return 0;
}
```

Output: `child read: Greetings`. Closing unused ends is essential: if the reader keeps its own write end open, it never sees end-of-file.

The shell's `ls | wc -l` is exactly this: the shell creates a pipe, forks twice, and uses `dup2()` to connect `ls`'s stdout to `fd[1]` and `wc`'s stdin to `fd[0]`.

### 8.2 Named pipes (FIFOs)

- Created with `mkfifo("/tmp/myfifo", 0666)` (or the `mkfifo` command); they appear as files in the file system.
- **No parent-child relationship** required; any process that can open the name can use it.
- **Persist** after the processes finish, until deleted.
- In UNIX they are half-duplex and same-machine; Windows named pipes allow full-duplex and communication across machines.

| | Ordinary pipe | Named pipe (FIFO) |
|---|---|---|
| Name in file system | No | Yes |
| Related processes only | Yes (parent-child) | No |
| Lifetime | Until the processes close it | Until explicitly deleted |
| Direction (UNIX) | Unidirectional | Half-duplex |

### 8.3 Other mechanisms (one line each)

- **Message queues:** kernel-held lists of typed messages (`msgget`, `msgsnd`, `msgrcv`; POSIX `mq_open`).
- **Signals:** asynchronous notifications carrying only a number (`kill`, `SIGCHLD`).
- **Sockets:** endpoints for communication, also across a network (IP address + port); the client-server standard.
- **Remote Procedure Call (RPC):** makes a call to a procedure in another process or machine look like a local call (stubs, marshalling).

> **বাংলায়:** Ordinary pipe এক দিকে ডেটা পাঠায় (fd[0] পড়া, fd[1] লেখা) আর শুধু parent-child-এর মধ্যে কাজ করে। Named pipe (FIFO)-এর ফাইল সিস্টেমে নাম থাকে, তাই সম্পর্কহীন process-ও ব্যবহার করতে পারে।

## 9. Exam variants you must be able to solve

| Asked | How to answer |
|---|---|
| "How many processes / child processes?" | Tree or $2^n$; subtract 1 for "child processes" |
| "How many times is X printed?" | Count processes executing the print; prints inside an $n$-iteration loop: $2^{n+1} - 2$ |
| `&&`/`\|\|` puzzles | Short-circuit trace; `&&` before `\|\|` |
| `if`/`break` puzzles | Fan or chain: $n + 1$ |
| "Output of this program with `wait()`" | Child's output first; without `wait` the order is undetermined |
| "Value of x in parent and child" | Separate copies |
| `printf` without `\n` before `fork()` | Printed twice |
| "Zombie vs orphan" | Table in Section 3 |
| "Shared memory vs message passing" | Table in Section 5 |
| "Bounded buffer: when full/empty, how many items?" | `(in+1)%N == out`, `in == out`, `(in−out+N)%N`, max N−1 |
| "Write a pipe program" | Section 8.1 |

## 10. Common mistakes

- Saying `fork()` returns the **parent's** PID to the child (it returns 0; the child uses `getppid()`).
- Counting "processes created" as $2^n$ instead of $2^n - 1$ (or vice versa); read whether the question includes the original.
- Forgetting that both processes continue **after** the `fork()` call, not from the start of `main`.
- Ignoring short-circuit evaluation in `&&`/`||` questions, or applying the wrong precedence.
- Assuming global variables are shared between parent and child.
- Expecting code after a successful `exec()` to run.
- Confusing `fd[0]` and `fd[1]`; forgetting to close unused pipe ends.
- Stating that shared memory needs a system call for every access.
- Saying the `in`/`out` bounded buffer of size N holds N items (it holds N−1).

## 11. Viva quick answers

- **What does `fork()` return?** 0 to the child, the child's PID to the parent, −1 on failure.
- **`fork()` vs `exec()`?** `fork()` creates a new process (a copy); `exec()` replaces the program in the current process (same PID).
- **Why `wait()`?** To block until a child finishes and collect its exit status, preventing zombies.
- **Copy-on-write?** Parent and child share pages read-only after `fork()`; a page is copied only when one of them writes it.
- **Zombie?** Terminated child whose parent has not called `wait()`; only its process-table entry remains.
- **Orphan?** Running child whose parent has exited; adopted by `init` (PID 1).
- **n forks create how many processes?** $2^n$ total, $2^n - 1$ new.
- **Two IPC models?** Shared memory and message passing.
- **Which is faster?** Shared memory, because after setup no kernel involvement is needed.
- **Pipe ends?** `fd[0]` read, `fd[1]` write; ordinary pipes are unidirectional and need a parent-child relation.
- **Zero-capacity buffering?** No queue; the sender blocks until the receiver takes the message (rendezvous).
- **Maximum items in a bounded buffer of size N (in/out version)?** N − 1.

## Summary

- A parent creates children with **`fork()`** (returns 0 / child PID / −1); the child is a COW copy; `exec()` replaces the program; `wait()` reaps; `exit()` terminates.
- **Zombie** = dead child not yet waited for; **orphan** = live child whose parent died, adopted by PID 1.
- **Counting:** $2^n$ processes for $n$ forks; $2^{n+1} - 2$ prints inside a loop; `&&`/`||` with short-circuit (e.g. `fork() && fork() || fork()` → 5); unflushed `printf` buffers are duplicated.
- **IPC:** shared memory (fast, programmer synchronises) vs message passing (kernel-mediated, simpler, works across machines); naming, blocking and buffering choices.
- **Bounded buffer:** empty `in == out`, full `(in+1)%N == out`, holds N−1 items.
- **Pipes:** ordinary (one-way, related processes, `fd[0]` read / `fd[1]` write) and named (FIFO, any processes, persistent).

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Processes" (Operations on processes, Interprocess communication, Pipes); Tanenbaum & Bos, *Modern Operating Systems*, "Process creation" and "Interprocess communication"; Stevens & Rago, *Advanced Programming in the UNIX Environment*, chapters on process control and IPC.
