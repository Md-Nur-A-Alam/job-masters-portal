## Operating system: what exams ask

Processes, scheduling, deadlock, memory management, file systems and Linux commands. Calculation questions (average waiting time, page faults) are common.
(প্রসেস, শিডিউলিং, ডেডলক, মেমোরি ম্যানেজমেন্ট ও লিনাক্স কমান্ড: হিসাবের প্রশ্নও আসে।)

## Basics

- An **OS** manages hardware and gives programs services: process, memory, file and device management, security, UI. Types: batch, time-sharing, real-time (RTOS), distributed, mobile.
- **Kernel** is the core; a **system call** is how a program asks the kernel for service. Linux kernel was created by Linus Torvalds (1991); Unix at Bell Labs.
- **Process** = program in execution. States: New, Ready, Running, Waiting (Blocked), Terminated. **PCB** stores process information. **Context switch** saves and restores state.
- **Thread** = lightweight unit within a process; threads share code, data and files but have their own stack and registers.

## CPU scheduling

| Algorithm | Notes |
|---|---|
| FCFS | Non-preemptive, simple, **convoy effect** |
| SJF | Shortest burst first; minimum average waiting time; starvation possible |
| SRTF | Preemptive SJF |
| Round Robin | Time quantum, preemptive, good for time-sharing |
| Priority | Starvation fixed by **aging** |

Waiting time = turnaround time - burst time. Example: bursts 24, 3, 3 under FCFS wait 0, 24, 27, average 17.

## Deadlock

Four necessary conditions: **mutual exclusion, hold and wait, no preemption, circular wait**. Handling: prevention, avoidance (**Banker's algorithm**), detection and recovery, ignoring (ostrich).
**Semaphore**: counting or binary; wait(P) and signal(V). **Mutex** is a lock with ownership. The **critical section** problem needs mutual exclusion, progress and bounded waiting.

## Memory management

- **Paging**: fixed-size pages and frames; causes internal fragmentation. **Segmentation**: variable-size logical units; causes external fragmentation.
- **Page replacement**: FIFO (can show **Belady's anomaly**), Optimal (best), LRU. **Thrashing**: too much paging, low CPU use. **TLB** caches page-table entries.
- Page size 4 KB = 12 offset bits; a 32-bit address then has 20 page-number bits.

## Files and Linux

- File systems: FAT32, NTFS (Windows), ext4 (Linux). Disk scheduling: FCFS, SSTF, SCAN (elevator), C-SCAN.
- Linux commands: `ls` list, `cd` change directory, `pwd` current directory, `cp`, `mv`, `rm`, `mkdir`, `cat`, `grep` search, `ps` processes, `kill`, `chmod` permissions (r=4, w=2, x=1; 755 = rwxr-xr-x), `sudo`.
