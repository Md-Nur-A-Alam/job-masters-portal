# Process Creation (fork) & IPC

**Clone with fork(), replace with exec(), reap with wait(), talk with pipes and shared memory**

Operating Systems · Process Management

Note: Open with a live demo if possible: compile a three-line program with fork(); fork(); printf("hi\n"); and let students guess the number of lines before running it. Plan: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Process tree and creation choices
2. fork, exec, wait, exit
3. Zombie and orphan
4. Counting fork() output
5. IPC: shared memory vs message passing
6. Bounded buffer and pipes

Note: Tell them fork() counting appears in nearly every written test and M.Sc. admission paper.

---

## Creating processes

- Parent → children → **process tree**; PID identifies each
- Linux root: `systemd` / `init`, **PID 1**
- Sharing: all / some / no resources
- Execution: concurrent, or parent **waits**
- Address space: **duplicate** (fork) or **new program** (exec, CreateProcess)

Note: Show `pstree -p` output if a Linux machine is available. Ask: "Who is the parent of your bash shell?"

---

## fork() returns three ways

```c
pid_t pid = fork();
if (pid < 0)       perror("fork");     /* -1: failed      */
else if (pid == 0) child_work();       /*  0: in child     */
else               parent_work(pid);   /* >0: child's PID  */
```

- Both continue **after** fork()
- Child gets a **copy** (copy-on-write) of memory
- Variables are **not** shared

Note: Ask: "What does the child get if it wants its parent's PID?" getppid(). Common error: thinking fork returns the parent's PID to the child.

---

## fork + exec + wait

```c
if (fork() == 0) {
    execlp("ls", "ls", "-l", NULL);
    printf("never printed if exec works\n");
} else {
    wait(NULL);
    printf("child done\n");
}
```

This is how a shell runs every command

Note: exec keeps the same PID and replaces the program. wait() makes the parent's line appear after ls's output.

---

## Zombie vs orphan

| | Zombie | Orphan |
|---|---|---|
| Who died | child | parent |
| Still running? | no | yes |
| Cause | parent didn't `wait()` | parent exited first |
| Fix | `wait()` / SIGCHLD | adopted by PID 1 |
| `ps` | `Z <defunct>` | PPID = 1 |

Note: Ask: "Can you kill a zombie with kill -9?" No, it is already dead; kill or fix its parent.

---

## Counting rules

1. Both processes continue from the **next** statement
2. **n** forks → **2ⁿ** processes (**2ⁿ − 1** new)
3. Child: fork() = 0 (false); parent: > 0 (true)
4. Short-circuit `&&`, `||`; `&&` binds tighter
5. Unflushed `printf` buffer is **copied**

Note: Insist on drawing a tree every time. Marks are given for the tree, not just the number.

---

## Worked example 1: loops

```c
for (i = 0; i < 3; i++) { fork(); printf("x\n"); }
```

| Iteration | Processes after fork | Lines |
|---|---|---|
| 0 | 2 | 2 |
| 1 | 4 | 4 |
| 2 | 8 | 8 |

Total **14** = 2ⁿ⁺¹ − 2; final processes **8**

Note: Ask before revealing: many students answer 8 or 24. Each process prints once per iteration it is alive in.

---

## Worked example 2: && and ||

`fork() && fork() || fork();`

```text
P0 --f1--> C1 (f1=0: skip f2, do f3 --> C4)
P0 --f2--> C2 (f2=0: left false, do f3 --> C3)
P0: true && true -> skip f3
```

**5** processes (P0, C1, C2, C3, C4)

Note: Trace it slowly on the board. Then ask for fork() || fork() && fork(): parse as fork() || (fork() && fork()) → 4.

---

## Pattern table (verified)

| Code | Processes |
|---|---|
| `fork() && fork()` | 3 |
| `fork() \|\| fork()` | 3 |
| `fork() && fork() && fork()` | 4 |
| `if (fork()==0) fork()` | 3 |
| loop of 3, child `break`s | 4 |
| `fork(); fork()&&fork()\|\|fork(); fork();` | 20 |

Note: For the last row: 2 × 5 × 2 = 20. Independent stages multiply.

---

## The buffering trap

| Code | Terminal | File |
|---|---|---|
| `printf("hi"); fork();` + `\n` later | hi ×2 | hi ×2 |
| `printf("hi\n"); fork();` | hi ×1 | hi ×2 |
| 2-iteration loop, `fork(); printf("-");` | 8 dashes | 8 |

Fix: `fflush(stdout)` before `fork()`

Note: Explain line buffering on terminals vs full buffering on files. This is a favourite trick in M.Sc. admission tests.

---

## Two IPC models

| | Shared memory | Message passing |
|---|---|---|
| Kernel | only at setup | every message |
| Speed | **faster** | slower |
| Sync | programmer | built in |
| Across machines | hard | **natural** |

Note: Ask: "Which would you use for a 4K video frame between two local processes? For a chat between two computers?" Shared memory; message passing (sockets).

---

## Bounded buffer (shared memory)

```c
/* producer */
while (((in + 1) % N) == out) ;   /* full  */
buffer[in] = item; in = (in + 1) % N;
/* consumer */
while (in == out) ;               /* empty */
item = buffer[out]; out = (out + 1) % N;
```

Holds **N − 1** items · count = (in − out + N) % N

Note: N = 10, in = 3, out = 7 → 6 items. Ask why one slot is wasted: to tell full from empty.

---

## Message passing choices

- **Naming:** direct (`send(P, m)`) or indirect (mailbox)
- **Sync:** blocking / non-blocking send and receive
- Blocking both = **rendezvous**
- **Buffering:** zero, bounded, unbounded capacity

Note: Zero capacity means the sender must wait for the receiver every time.

---

## Pipes

```c
int fd[2]; pipe(fd);          /* fd[0] read, fd[1] write */
if (fork() == 0) { close(fd[1]); read(fd[0], buf, 31); }
else             { close(fd[0]); write(fd[1], "Hi", 2); }
```

| Ordinary pipe | Named pipe (FIFO) |
|---|---|
| parent-child only | any processes |
| one-way, no name | file-system name, persistent |

Note: Explain `ls | wc -l` as a pipe created by the shell. Stress closing unused ends so the reader sees EOF.

---

## Exam patterns

- Count processes / prints (loops, &&, ||, if, break)
- Output order with and without `wait()`
- Values of a variable in parent and child
- Zombie vs orphan; fork vs exec
- Shared memory vs message passing
- Bounded buffer conditions; write a pipe program

Note: Remind students to write "assuming fork succeeds and stdout is a terminal" when buffering could matter.

---

## Summary

- fork: 0 / PID / −1; exec replaces; wait reaps
- Zombie = dead, not waited; orphan = parent died
- 2ⁿ processes; loop prints 2ⁿ⁺¹ − 2; short-circuit
- Shared memory fast; message passing simple
- Bounded buffer holds N − 1; pipes fd[0]/fd[1]

**Exercise:** How many processes does `fork(); if (fork() == 0) fork(); printf("A\n");` create, and how many times is A printed?

Note: Answer: the first fork gives 2 processes; each then runs `if (fork()==0) fork();` which turns 1 process into 3. Total 2 × 3 = 6 processes (5 created), A printed 6 times.
