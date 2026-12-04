# API & System Call

> **In one line:** A **system call** is the controlled doorway through which a user program asks the kernel to do privileged work (open a file, create a process, send data); an **API** is the friendlier library interface (POSIX, Win32, Java) that programmers actually call, and which usually invokes one or more system calls on their behalf.
>
> **বাংলায়:** User program নিজে hardware বা file system-এ সরাসরি হাত দিতে পারে না; তাকে kernel-এর কাছে "অনুরোধ" পাঠাতে হয়, সেই অনুরোধের নাম system call। প্রোগ্রামাররা সাধারণত সরাসরি system call লেখে না, তারা API (যেমন printf, fopen, CreateFile) ব্যবহার করে, আর API ভেতরে ভেতরে system call করে।

**Learning objectives.** After this lecture you can:

1. Define *system call*, *API* and *system-call interface* in textbook language and explain how they differ.
2. Draw and explain the figure **user application → API → system-call interface → kernel**, including the system-call table and the mode switch.
3. Trace what happens, step by step, when a C program calls `printf()` or `open()`.
4. Describe the **three methods of passing parameters** to the kernel.
5. List the **six types of system calls** with matching **Windows and UNIX/Linux** examples.
6. Count the system calls a simple program makes, read `strace` output, and handle return values and `errno`.

**Where it sits.** This topic follows *OS definition & architecture* and *Kernel* (where you met **user mode vs kernel mode**). The system call is the *only legal way* to cross from user mode to kernel mode on purpose, so it connects directly to *OS services & interrupts* (a system call is a software interrupt, a *trap*), to *Process creation* (`fork()`, `exec()`, `wait()`), and to *IPC* (pipes, shared memory, sockets).

## 1. Why system calls exist: dual-mode operation

Modern CPUs run in at least two modes, recorded in a **mode bit**:

| Mode | Mode bit | Who runs here | What is allowed |
|---|---|---|---|
| **User mode** | 1 | Applications, libraries | Ordinary instructions only |
| **Kernel mode** (supervisor, system, privileged mode) | 0 | The OS kernel | Every instruction, including **privileged instructions** (I/O, timer setting, interrupt control, MMU changes, halting) |

If a user program tries to execute a privileged instruction directly, the hardware does not execute it; it **traps** to the OS, which usually terminates the program. So how does an ordinary program ever print anything or read a file? It **asks** the kernel. That request is a system call.

> **Key idea:** A **system call** is a programmatic request by a process for a service from the operating-system kernel. It is implemented by a special instruction (a *trap* / *software interrupt*: `syscall` on x86-64, `int 0x80` on old 32-bit Linux, `svc` on ARM) that switches the CPU to kernel mode and jumps to a fixed, kernel-chosen entry point.

Because the entry point is fixed by the kernel, a user program cannot jump into the middle of kernel code; it can only knock on the official door and state which service it wants. That is the whole protection argument.

> **বাংলায়:** CPU-তে mode bit থাকে: user mode (1) আর kernel mode (0)। Privileged কাজ শুধু kernel mode-এ চলে। User program trap instruction দিয়ে kernel-এ ঢোকে, কিন্তু kernel-ঠিক-করা দরজা দিয়েই ঢুকতে পারে; এটাই system call।

## 2. What is an API, and why not call the kernel directly?

An **Application Programming Interface (API)** specifies a set of functions available to an application programmer, including the parameters each function takes and the values it returns. The three APIs every textbook names are:

| API | Used on | Example function | System call it typically invokes |
|---|---|---|---|
| **Windows API (Win32/Win64)** | Windows | `CreateFile()`, `ReadFile()` | `NtCreateFile`, `NtReadFile` |
| **POSIX API** | UNIX, Linux, macOS | `open()`, `read()`, `fork()` | `openat`, `read`, `clone`/`fork` |
| **Java API** | Java Virtual Machine | `FileInputStream.read()` | goes through the JVM, then the host OS API |

The library that implements the API on UNIX/Linux is the **C standard library** (`libc`, e.g. glibc). On Windows it is a set of DLLs (`kernel32.dll`, `ntdll.dll`).

**Why programmers use the API instead of raw system calls** (a guaranteed 3–5 mark question):

1. **Portability.** A program written to POSIX compiles on any POSIX system, even though system-call numbers and calling conventions differ between kernels and CPUs.
2. **Ease of use.** Raw system calls need the call number in a register and arguments in specific registers; the API hides that behind a normal C function.
3. **Extra work in user space.** `printf()` formats text and **buffers** it, then makes a single `write()` system call; `malloc()` manages a heap and only occasionally calls `brk`/`mmap`.
4. **Stability.** The kernel may add, renumber (across architectures) or reimplement system calls; the API stays the same.

**API vs system call — the exact relationship.** One API function may make **zero**, **one** or **many** system calls:

| API function | System calls made |
|---|---|
| `strlen()`, `abs()`, `sqrt()` | **zero** (pure user-mode computation) |
| `getpid()`, `write()` (POSIX wrapper) | **one** |
| `printf()` | zero (only buffered) or one `write()` when the buffer is flushed |
| `fopen()` + `fread()` loop | one `openat`, then one `read` per buffer refill |
| `system("ls")` | many: `clone`/`fork`, `execve`, `wait4`, … |

> **বাংলায়:** API হলো প্রোগ্রামারের জন্য সহজ function-এর তালিকা (POSIX, Win32, Java API)। একটা API function শূন্য, এক বা অনেকগুলো system call করতে পারে; যেমন strlen() কোনো system call করে না, কিন্তু printf() শেষে write() system call করে।

## 3. The figure: API → system-call interface → kernel

This is the figure examiners ask you to "draw and explain". It is the textbook's picture of a user application invoking `open()`.

```text
                 USER MODE  (mode bit = 1)
 +------------------------------------------------------+
 |  user application                                    |
 |        fd = open("data.txt", O_RDONLY);              |
 |                     |                                |
 |                     v                                |
 |  API / C library (libc):  open() wrapper             |
 |    - put syscall number (open) in a register         |
 |    - put arguments in registers                      |
 |    - execute trap instruction  (syscall / int 0x80)  |
 +---------------------|--------------------------------+
 ======================|====== mode switch: 1 -> 0 ======
                       v
                 KERNEL MODE (mode bit = 0)
 +------------------------------------------------------+
 |  system-call interface                               |
 |    - save user registers                             |
 |    - look up number i in the SYSTEM-CALL TABLE       |
 |                                                      |
 |      table index    kernel routine                   |
 |          0          sys_read                         |
 |          1          sys_write                        |
 |          2          sys_open   <---- i               |
 |          3          sys_close                        |
 |          ...        ...                              |
 |                     |                                |
 |                     v                                |
 |  implementation of open() system call (file system,  |
 |  permission check, file descriptor allocation)       |
 |                     |                                |
 |     return value (fd or -errno) placed in a register |
 +---------------------|--------------------------------+
 ======================|====== mode switch: 0 -> 1 ======
                       v
   libc wrapper: if result < 0 -> set errno, return -1
   back in user application:  fd = 3
```

**Explaining the figure, part by part:**

1. **User application.** Calls an API function exactly like any other C function. It does not know (or care) about system-call numbers.
2. **API (C library wrapper).** Each system call has a number. The wrapper loads that number into a known register (`rax` on x86-64) and the arguments into others (`rdi`, `rsi`, `rdx`, `r10`, `r8`, `r9`), then executes the **trap instruction**.
3. **Mode switch.** The trap raises the CPU to kernel mode and transfers control to the kernel's single system-call entry point. This is **not** an ordinary function call; it is a controlled transfer with privilege change.
4. **System-call interface.** The kernel's dispatcher. It saves the caller's state, validates the call number, and uses it as an **index into the system-call table** (an array of function pointers) to find the right kernel routine.
5. **Kernel implementation.** The routine does the real work: checks permissions, validates user pointers, talks to the file system or device drivers.
6. **Return.** The result (a file descriptor, a byte count, or an error code) goes back in a register; the CPU returns to user mode (`sysret`/`iret`) at the instruction after the trap. The wrapper converts a kernel error into the C convention: return `-1` and set `errno`.

> **Key idea:** The **system-call interface** is the kernel-side layer that intercepts calls in the API and invokes the necessary system call, using a table indexed by system-call number. The caller needs to know nothing about how the call is implemented; it just obeys the API and understands what the OS will do as a result.

**Real numbers (Linux, x86-64, verified from `<sys/syscall.h>`):** `read` = 0, `write` = 1, `open` = 2, `close` = 3, `getpid` = 39, `fork` = 57, `execve` = 59, `exit` = 60, `wait4` = 61, `kill` = 62, `openat` = 257. Linux x86-64 has a few hundred system calls; Windows has a similar number, but Microsoft does **not** document them, because programs are meant to use the Win32 API only.

> **বাংলায়:** ছবিটার মূল কথা: application → API wrapper → trap instruction দিয়ে kernel mode → system-call interface নম্বর দেখে system-call table থেকে সঠিক routine বের করে → কাজ শেষে ফলাফল নিয়ে আবার user mode। ছবি আঁকার সময় mode switch-এর দাগটা অবশ্যই দেখাবে।

## 4. A second figure: the C library and `printf()`

Silberschatz also shows the standard C library handling `printf()`. It is worth drawing because it shows that the *API function* and the *system call* have different names.

```text
  #include <stdio.h>
  int main() {
      printf("Greetings");     -----+         user mode
      return 0;                     |
  }                                 v
                    standard C library: printf()
                    formats + buffers text, then calls write()
                                    |
  ----------------------------------|------------  trap
                                    v               kernel mode
                    write() system call  -> terminal driver -> screen
```

**Verified example: buffering changes the order.** On Linux:

```c
#include <stdio.h>
#include <unistd.h>
int main(void) {
    printf("A");            /* library call: "A" goes into stdout's buffer   */
    write(1, "B", 1);       /* system call:  "B" goes to the screen at once  */
    printf("C\n");          /* "C\n" joins the buffer; newline flushes it     */
    return 0;
}
```

Output: **`BAC`**. `strace` confirms only two `write` system calls were made:

```text
write(1, "B", 1)                        = 1
write(1, "AC\n", 3)                     = 3
```

The program has three output statements but only two system calls, and their order differs from the source order. This one example proves (a) `printf` is an API function, not a system call, (b) the library buffers, and (c) `write` is (a thin wrapper around) a system call.

> **বাংলায়:** printf() নিজে system call নয়; সে লেখাটা buffer-এ জমা রাখে, পরে write() system call দিয়ে একসাথে পাঠায়। তাই output "BAC" আসে, "ABC" নয়।

## 5. Passing parameters to the kernel

A system call often needs more information than its number, e.g. `read(fd, buf, count)` needs three arguments. There are **three general methods**:

| Method | How | Pros / cons | Used by |
|---|---|---|---|
| **1. Registers** | Put each parameter in a CPU register | Fastest; limited by the number of registers | Linux x86-64 (up to 6 args in `rdi, rsi, rdx, r10, r8, r9`) |
| **2. Block / table in memory** | Store parameters in a block in memory; pass the **address of the block** in a register | Any number/size of parameters; one extra memory access | Linux (for large structures), Solaris |
| **3. Stack** | Program **pushes** parameters onto the stack; the OS **pops** them | Flexible; needs kernel to read the user stack safely | Older x86 conventions, some UNIXes |

The block method, drawn as the textbook draws it:

```text
   user program                        kernel
 +------------------+
 |  X: [param 1]    |  <--+
 |     [param 2]    |     |      register:  X  (address of block)
 |     [param 3]    |     |           |
 |                  |     +-----------+---- code for system call 13
 |  load address X  |                      reads params from table X
 |  system call 13  |  --- trap ------->   performs the service
 +------------------+
```

Block and stack methods are preferred when there are **more parameters than registers**, or when a parameter is large (a `struct stat`, a `sockaddr`). Many systems mix the methods: small values in registers, pointers to user buffers for big data.

**Safety point (viva favourite):** the kernel never trusts a user pointer. Before reading or writing a user buffer it checks that the address really belongs to the calling process (Linux uses `copy_from_user()` / `copy_to_user()`). Otherwise a program could pass a kernel address and make the kernel overwrite itself.

> **বাংলায়:** Parameter পাঠানোর তিন উপায়: register-এ, memory-র একটা block-এ (block-এর address register-এ দিয়ে), আর stack-এ push করে। Parameter বেশি বা বড় হলে block বা stack পদ্ধতি লাগে।

## 6. Types of system calls (six categories)

Silberschatz groups system calls into six major categories. Learn the categories, two or three examples each, and the Windows/UNIX pairs.

### 6.1 Process control
create/terminate process; load, execute; end (normal), abort (abnormal); get/set process attributes; wait for time; wait event, signal event; allocate and free memory; dump memory on error; acquire/release locks.

### 6.2 File management
create file, delete file; open, close; read, write, reposition (`lseek`); get/set file attributes.

### 6.3 Device management
request device, release device; read, write, reposition; get/set device attributes; logically attach or detach devices. (UNIX treats devices as special files, so many file calls are reused.)

### 6.4 Information maintenance
get/set time or date; get/set system data; get/set process, file or device attributes (e.g. `getpid()`). Debugging support (`ptrace`, single-step) also falls here.

### 6.5 Communications
create/delete communication connection; send/receive messages; transfer status information; attach/detach remote devices. Two models: **message passing** (pipes, sockets, `send/recv`) and **shared memory** (`shm_open`, `mmap`).

### 6.6 Protection
get/set permissions (`chmod`, `chown`, `umask`); allow/deny user access.

### 6.7 The Windows–UNIX table (memorise)

| Category | Windows | UNIX / Linux |
|---|---|---|
| Process control | `CreateProcess()` | `fork()` |
| | `ExitProcess()` | `exit()` |
| | `WaitForSingleObject()` | `wait()` |
| File management | `CreateFile()` | `open()` |
| | `ReadFile()` | `read()` |
| | `WriteFile()` | `write()` |
| | `CloseHandle()` | `close()` |
| Device management | `SetConsoleMode()` | `ioctl()` |
| | `ReadConsole()` | `read()` |
| | `WriteConsole()` | `write()` |
| Information maintenance | `GetCurrentProcessID()` | `getpid()` |
| | `SetTimer()` | `alarm()` |
| | `Sleep()` | `sleep()` |
| Communications | `CreatePipe()` | `pipe()` |
| | `CreateFileMapping()` | `shm_open()` |
| | `MapViewOfFile()` | `mmap()` |
| Protection | `SetFileSecurity()` | `chmod()` |
| | `InitializeSecurityDescriptor()` | `umask()` |
| | `SetSecurityDescriptorGroup()` | `chown()` |

Notice the asymmetry: Windows `CreateProcess()` creates **and** loads a new program in one call; UNIX splits this into `fork()` (duplicate) + `exec()` (replace image). That design difference is a classic viva follow-up.

> **বাংলায়:** System call ছয় ধরনের: process control, file management, device management, information maintenance, communications আর protection। প্রতিটার জন্য Windows আর UNIX-এর একটা করে উদাহরণ (যেমন CreateProcess ↔ fork, CreateFile ↔ open) মুখস্থ রাখো।

## 7. Worked example: system calls in a file-copy program

Silberschatz's classic illustration: *how many system calls does a simple "copy file A to file B" program make?* Even before copying, an interactive version would make many: write a prompt, read the input file name, write another prompt, read the output name, open the input (abort with an error message if it does not exist), create the output (if it exists, ask or abort), then loop read/write, then close both, write a completion message and exit. A program that "does nothing" makes dozens of system calls.

A minimal POSIX version:

```c
#include <fcntl.h>
#include <unistd.h>
#include <stdio.h>
int main(int argc, char *argv[]) {
    char buf[4096];
    ssize_t n;
    int in  = open(argv[1], O_RDONLY);
    if (in < 0) { perror("open source"); return 1; }
    int out = open(argv[2], O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (out < 0) { perror("open dest"); close(in); return 1; }
    while ((n = read(in, buf, sizeof buf)) > 0)
        write(out, buf, n);
    close(in);
    close(out);
    return 0;
}
```

**Question.** The input file is **10,000 bytes** and the buffer is **4,096 bytes**. How many system calls does the copy part (open to close) make?

**Step 1: reads.** `read` returns 4096, 4096, then $10000 - 8192 = 1808$, then **0** (end of file, which ends the loop). Reads $= \lceil 10000/4096 \rceil + 1 = 3 + 1 = 4$.

**Step 2: writes.** One `write` per non-zero read: $\lceil 10000/4096 \rceil = 3$.

**Step 3: open and close.** 2 opens + 2 closes = 4.

**Total** $= 4 + 3 + 4 = $ **11** system calls.

General formula for a file of $S$ bytes and buffer $B$: 

$$\text{calls} = \underbrace{\left(\lceil S/B\rceil + 1\right)}_{\text{reads}} + \underbrace{\lceil S/B\rceil}_{\text{writes}} + 4$$

`strace` on Linux confirms it exactly:

```text
openat(AT_FDCWD, "big.bin", O_RDONLY)   = 3
openat(AT_FDCWD, "o.bin", O_WRONLY|O_CREAT|O_TRUNC, 0644) = 4
read(3, ..., 4096)  = 4096      write(4, ..., 4096) = 4096
read(3, ..., 4096)  = 4096      write(4, ..., 4096) = 4096
read(3, ..., 4096)  = 1808      write(4, ..., 1808) = 1808
read(3, "", 4096)   = 0
close(3) = 0
close(4) = 0
```

Two lessons from the trace: (1) glibc's `open()` actually issues the **`openat`** system call, more evidence that the API name and the system-call name need not match; (2) before `main()` even starts, the loader makes many more calls (`execve`, `mmap`, `openat` of `libc.so`, …).

**Self-check.** Copying an **8,192-byte** file with the same buffer: reads = 2 + 1 = 3, writes = 2, total = **9** (also confirmed by `strace`). With a **1-byte** buffer and 10,000 bytes: 10,001 + 10,000 + 4 = **20,005** calls, which is why buffer size matters so much for I/O performance.

> **বাংলায়:** প্রতিটা read/write একটা করে system call, আর শেষে একটা অতিরিক্ত read লাগে যেটা 0 ফেরত দেয় (EOF)। তাই 10,000 byte, 4,096 buffer হলে 4 read + 3 write + 2 open + 2 close = 11 টা system call।

## 8. Return values, errors and the raw `syscall()` interface

POSIX convention: on success a system call returns a non-negative value (bytes transferred, a file descriptor, a PID); on failure the wrapper returns **−1** and stores the error code in the global **`errno`** (`EBADF`, `ENOENT`, `EACCES`, …). `perror()` prints a readable message.

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/syscall.h>
int main(void) {
    ssize_t n = write(1, "Hello, OS\n", 10);        /* libc wrapper            */
    printf("write returned %zd\n", n);
    long m = syscall(SYS_write, 1, "Raw call\n", 9); /* generic syscall entry  */
    printf("syscall returned %ld\n", m);
    n = write(-1, "x", 1);                          /* invalid descriptor      */
    perror("write to fd -1");
    printf("returned %zd\n", n);
    return 0;
}
```

Output on a terminal (verified):

```text
Hello, OS
write returned 10
Raw call
syscall returned 9
write to fd -1: Bad file descriptor
returned -1
```

`syscall(SYS_write, …)` shows that you *can* bypass the named wrapper and request a call by number, but the result is unportable. Windows reports errors differently: functions return `FALSE`/`INVALID_HANDLE_VALUE` and you call `GetLastError()`.

> **বাংলায়:** System call ব্যর্থ হলে সাধারণত −1 ফেরত দেয় আর errno-তে কারণ লিখে রাখে; perror() সেটা পড়ে বার্তা দেখায়।

## 9. Cost of a system call, and how OSs reduce it

A system call is far more expensive than a function call, because it involves a trap, a mode switch, saving and restoring registers, argument validation, and often cache/TLB effects (worse since the Meltdown mitigations that separate kernel page tables).

| | Ordinary function call | System call |
|---|---|---|
| Instruction | `call` / `ret` | `syscall`/`int`/`svc` and `sysret`/`iret` |
| Privilege change | No | **Yes, user → kernel → user** |
| Entry point | Any address the caller chooses | **Fixed by the kernel** |
| Validation of arguments | None | Kernel validates every pointer and value |
| Typical cost | a few ns | about a hundred ns to a few µs |

Ways to reduce the cost:

- **Buffering in the library** (`printf`, `fwrite`): fewer, larger `write` calls.
- **Bigger buffers** (Section 7: 11 calls instead of 20,005).
- **vDSO / fast paths:** Linux maps a small kernel-provided page into each process so calls like `gettimeofday()` and `clock_gettime()` run *without* entering the kernel.
- **Batching interfaces:** `readv/writev`, `sendmmsg`, `io_uring`.

> **বাংলায়:** System call সাধারণ function call-এর চেয়ে অনেক ধীর, কারণ mode switch আর যাচাই লাগে। তাই library buffering করে system call-এর সংখ্যা কমায়।

## 10. System programs vs system calls (quick distinction)

**System programs** (system utilities) are ordinary user-mode programs shipped with the OS (file managers, `ls`, `cp`, compilers, shells) that provide a convenient environment. They are *built on* system calls. Example: the `cp` command is a system program; `open`, `read`, `write` are the system calls it uses. Most users see the OS through system programs, not through system calls.

| Layer | Example |
|---|---|
| User | types `cp a.txt b.txt` |
| System program | `cp` |
| API | `open()`, `read()`, `write()` in libc |
| System-call interface | dispatcher + table |
| Kernel | file system, disk driver |
| Hardware | disk controller |

> **বাংলায়:** cp, ls, shell এগুলো system program, অর্থাৎ সাধারণ user-mode প্রোগ্রাম; এরা নিজেরাই open/read/write system call ব্যবহার করে কাজ করে।

## 11. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Define system call. Explain with a figure how a user application invokes `open()`." | Definition (Section 1) + figure (Section 3) + the six numbered explanation steps |
| "Differentiate API and system call." | Table in Section 12 + "one API call → 0, 1 or many system calls" + the `printf/write` example |
| "Why do programmers prefer APIs?" | Portability, ease, stability, extra user-space work |
| "Describe the methods of passing parameters to the OS." | Registers, block/table, stack (figure for the block method) |
| "Classify system calls with examples." | Six categories + Windows/UNIX table |
| "How many system calls does this copy program make?" | $(\lceil S/B\rceil+1) + \lceil S/B\rceil + 4$, show each read return value |
| "What is the output?" (printf + write) | Reason about buffering; `write` appears first |
| MCQ: "Which of these is not a system call?" | `printf`, `strlen`, `malloc` are library functions; `fork`, `read`, `open`, `exec` are system calls |

## 12. API vs system call: the comparison table

| Point | API | System call |
|---|---|---|
| What it is | A set of library functions with defined parameters and return values | A request to the kernel for a privileged service |
| Runs in | User mode (library code) | Starts in user mode, executes **in kernel mode** |
| Defined by | A standard or vendor (POSIX, Win32, Java) | The kernel |
| Portability | High: same API on many systems | Low: numbers and conventions differ by OS and CPU |
| Mechanism | Ordinary function call | Trap / software interrupt with mode switch |
| Relationship | May call 0, 1 or many system calls | Usually reached through an API wrapper |
| Examples | `printf`, `fopen`, `CreateFile`, `malloc` | `write`, `openat`, `NtCreateFile`, `brk`/`mmap` |

## 13. Common mistakes

- Calling `printf()` or `malloc()` a system call. They are **library (API) functions**; they *use* `write()` and `brk()/mmap()`.
- Saying a system call is "a function in the kernel that the program calls directly". The program cannot jump into the kernel; it executes a **trap** to a fixed entry point.
- Drawing the figure without the **mode-switch line** or without the **system-call table**.
- Listing only "file" and "process" system calls; the question wants **six** categories.
- Mixing up the Windows/UNIX pairs (e.g. pairing `CreateProcess` with `exec`; the textbook pairs it with `fork`).
- Forgetting the final **EOF `read` returning 0** when counting system calls.
- Saying parameters are passed "only on the stack".

## 14. Viva quick answers

- **What is a system call?** A programmatic request from a process to the kernel for a privileged service, made through a trap instruction that switches to kernel mode.
- **What is an API?** A specified set of functions (with parameters and return values) available to programmers, e.g. POSIX, Win32, Java API.
- **Is `printf` a system call?** No, a C library function; it eventually calls the `write` system call.
- **What is the system-call interface?** The kernel layer that receives the trap, uses the system-call number to index the system-call table, and invokes the right kernel routine.
- **How does the kernel know which service is wanted?** By the system-call number placed in a register (e.g. `rax` on x86-64).
- **Three ways to pass parameters?** Registers, a memory block whose address is in a register, the stack.
- **Six types of system calls?** Process control, file management, device management, information maintenance, communications, protection.
- **Windows equivalent of `fork()`?** `CreateProcess()` (which also loads the new program).
- **Why are system calls slower than function calls?** Mode switch, saving state, argument validation, cache/TLB effects.
- **Is a system call an interrupt?** It is a **software interrupt / trap**: synchronous and deliberately caused by the program.
- **Why use the API instead of system calls directly?** Portability, simplicity, stability, extra library features like buffering.
- **Name a call that needs no kernel entry on Linux.** `gettimeofday()` / `clock_gettime()` via the vDSO.

## Summary

- **System call** = controlled entry into the kernel via a **trap**; the only legal user-to-kernel transition on request.
- **API** (POSIX, Win32, Java) = library functions programmers use; one API call makes 0, 1 or many system calls.
- **Figure:** application → API wrapper (number + args in registers, trap) → **system-call interface** (index the **system-call table**) → kernel routine → return value → user mode.
- **Parameter passing:** registers, memory block (address in a register), stack.
- **Six types:** process control, file management, device management, information maintenance, communications, protection; know the Windows/UNIX pairs.
- **Counting calls:** reads $= \lceil S/B\rceil+1$, writes $= \lceil S/B\rceil$, plus open/close; 10,000 B with a 4,096 B buffer → **11** calls.
- `printf("A"); write(1,"B",1); printf("C\n");` prints **BAC** because of library buffering.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Operating-System Structures" (system calls, API, types of system calls); Tanenbaum & Bos, *Modern Operating Systems*, "System Calls"; Stallings, *Operating Systems: Internals and Design Principles*, "Operating System Overview".
