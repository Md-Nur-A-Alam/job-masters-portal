# API & System Call

**How a program asks the kernel for help**

Operating Systems · OS Structure

Note: Open with a question: "Your program prints 'Hello'. Who actually touches the screen hardware: your program or the OS?" Let two or three students answer. Today we follow that one printf all the way into the kernel and back. About 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Why programs cannot touch hardware: dual mode
2. System call and API: definitions
3. The figure: API → system-call interface → kernel
4. Passing parameters
5. Six types of system calls (Windows vs UNIX)
6. Worked example: counting system calls

Note: Tell the class the exam payoff: "draw the figure", "API vs system call" and "types of system calls" appear almost every year.

---

## Dual-mode operation

| Mode | Bit | Can run |
|---|---|---|
| User | 1 | ordinary instructions |
| Kernel | 0 | **all**, incl. privileged (I/O, timer, MMU) |

- Privileged instruction in user mode → **trap** → OS kills the program
- So user programs must **ask** the kernel

Note: Recall the kernel lecture. Ask: "What would happen if any program could disable interrupts?" Answer: it could monopolise the CPU forever.

---

## Definitions

- **System call:** a request by a process to the kernel for a privileged service, made through a **trap** instruction (`syscall`, `int 0x80`, `svc`)
- **API:** a specified set of functions, parameters and return values for programmers
  - POSIX · Windows (Win32) · Java API
- **System-call interface:** kernel layer that dispatches by **number**

Note: Write the three definitions on the board; students should copy them word for word. Stress that the trap goes to a fixed kernel entry point: that is the protection.

---

## The figure

```text
 app:   fd = open("a.txt", O_RDONLY)
          |
 libc:  rax = 2 (open), args -> regs, syscall
 ========|======== user -> kernel ========
 syscall interface:  table[2] -> sys_open
          |
 kernel: check perms, find inode, alloc fd
          |  return 3 in rax
 ========|======== kernel -> user ========
 libc:  <0 ? errno,-1 : value      app: fd = 3
```

Note: Draw this live, top to bottom, and label the two mode-switch lines in red. Ask: "Which part knows the number 2?" The library and the kernel, not the application. That hiding is the API's job.

---

## Why use an API?

- **Portability:** same POSIX code on Linux, macOS, BSD
- **Ease:** no registers, no numbers
- **Stability:** kernel may change, API stays
- **Extra work:** buffering, formatting, heap management

One API call → **0, 1 or many** system calls

Note: Examples: strlen makes zero system calls, getpid one, system("ls") many (fork/clone, execve, wait4).

---

## printf is not a system call

```c
printf("A");
write(1, "B", 1);
printf("C\n");
```

Output: **BAC**

strace: `write(1,"B",1)` then `write(1,"AC\n",3)`

Note: Ask for predictions before revealing. Most students say ABC. Explain: printf buffers in user space; write goes straight to the kernel. Three statements, only two system calls.

---

## Passing parameters

| Method | Idea | Used by |
|---|---|---|
| Registers | args in CPU registers | Linux x86-64 (≤ 6) |
| Block / table | address of block in a register | Linux, Solaris |
| Stack | push; OS pops | older conventions |

Kernel **validates** every user pointer

Note: Draw the block method: memory block X with parameters, register holds X, "system call 13" reads from X. Ask: why not always registers? Too few registers, large structs.

---

## Six types of system calls

1. **Process control:** create, terminate, load, wait
2. **File management:** create, open, read, write, close
3. **Device management:** request, release, ioctl
4. **Information maintenance:** time, date, getpid
5. **Communications:** pipes, messages, shared memory
6. **Protection:** permissions, chmod

Note: Mnemonic "PF-DICP" (Process, File, Device, Information, Communication, Protection). Ask the class to classify sleep(): information maintenance (timer) in the textbook table.

---

## Windows vs UNIX

| | Windows | UNIX |
|---|---|---|
| Process | CreateProcess · ExitProcess · WaitForSingleObject | fork · exit · wait |
| File | CreateFile · ReadFile · WriteFile · CloseHandle | open · read · write · close |
| Device | SetConsoleMode | ioctl |
| Info | GetCurrentProcessID · SetTimer · Sleep | getpid · alarm · sleep |
| Comm. | CreatePipe · CreateFileMapping · MapViewOfFile | pipe · shm_open · mmap |
| Protect | SetFileSecurity | chmod · umask · chown |

Note: Point out CreateProcess = fork + exec in one call. That difference is a favourite viva follow-up.

---

## Worked example: copy program

```c
in  = open(src, O_RDONLY);
out = open(dst, O_WRONLY|O_CREAT|O_TRUNC, 0644);
while ((n = read(in, buf, 4096)) > 0)
    write(out, buf, n);
close(in); close(out);
```

File = **10,000 B**, buffer = **4,096 B**. How many system calls?

Note: Give students two minutes. The common wrong answer is 10 (they forget the final read that returns 0).

---

## Worked example: answer

| Call | Count | Why |
|---|---|---|
| read | 4 | 4096, 4096, 1808, **0 (EOF)** |
| write | 3 | one per non-zero read |
| open + close | 4 | 2 + 2 |
| **Total** | **11** | verified with strace |

$$\text{calls} = (\lceil S/B\rceil + 1) + \lceil S/B\rceil + 4$$

Note: Self-check: 8,192 bytes → 3 + 2 + 4 = 9. With a 1-byte buffer, 10,000 bytes → 20,005 calls. That is why buffering matters. Also mention strace shows openat, not open.

---

## Errors and cost

- Failure → returns **−1**, sets **errno** (`perror` prints it)
- Windows: FALSE / INVALID_HANDLE_VALUE + `GetLastError()`
- System call ≫ function call: trap, mode switch, validation
- Reduce: buffering, bigger buffers, vDSO (`clock_gettime`), batching

Note: Ask: "Why is a system call slower than a function call?" Expect: mode switch, saved state, argument checks.

---

## API vs system call

| | API | System call |
|---|---|---|
| Runs in | user mode | kernel mode |
| Defined by | standard / vendor | kernel |
| Portable | yes | no |
| Mechanism | function call | trap + mode switch |
| Example | printf, CreateFile | write, NtCreateFile |

Note: This table is the full-mark answer to "differentiate API and system call". Have students copy it.

---

## Exam patterns

- Define system call; explain with a **figure**
- Differentiate **API vs system call**
- **Parameter passing** methods
- **Classify** system calls with Windows/UNIX examples
- **Count** system calls in a copy loop
- **Output** of printf + write

Note: Remind students: in every figure, show the mode-switch line and the system-call table. Those two details separate full marks from half marks.

---

## Summary

- System call = **trap** into the kernel at a fixed entry point
- API = portable library layer (POSIX, Win32, Java)
- Interface uses the **number** to index the **system-call table**
- Parameters: registers · memory block · stack
- Six types: process, file, device, info, communication, protection

**Exercise:** copy a 5,000-byte file with a 1,024-byte buffer. How many system calls (open to close)?

Note: Exercise answer: reads = ceil(5000/1024) + 1 = 5 + 1 = 6 (1024, 1024, 1024, 1024, 904, 0); writes = 5; open + close = 4; total = 15.
