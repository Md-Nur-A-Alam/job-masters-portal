# File Systems & Protection

**From raw disk blocks to named, shared and protected files**

Operating Systems · Storage & Protection

Note: Open with: "When you double-click report.pdf, how does the OS find the right 300 blocks among millions, and how does it know you are allowed to read it?" Plan: 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Files: attributes, operations, open-file tables
2. Access methods
3. Directory structures
4. Allocation methods + inode numerical
5. Free-space management
6. Protection (access matrix) and security threats

Note: Tell them the inode max-file-size numerical is the most common written-test question from this chapter.

---

## Files

- **Attributes:** name, identifier, type, location, size, protection, timestamps
- **Operations:** create, read, write, seek, delete, truncate
- **FCB / inode** holds attributes + block pointers
- **open()**: search directory once, cache FCB

Per-process table (file pointer) → system-wide table (FCB, open count)

Note: Ask: "If two processes open the same file, do they share the file pointer?" No, each has its own entry in the per-process table.

---

## Access methods

| Method | How | Model | Example |
|---|---|---|---|
| Sequential | next, next, next | Tape | Logs, compilers |
| Direct | record n at n × L | Disk | Databases |
| Indexed | key → index → block | Disk + index | ISAM, student ID lookup |

Note: Example: 100-byte records, record 25 starts at byte 2,500. Ask: "Can you simulate direct access on a tape?" Only very slowly.

---

## Directory structures

| Structure | Gain | Problem |
|---|---|---|
| Single-level | simple | unique names |
| Two-level | per-user names | no grouping |
| Tree | paths, grouping | no sharing |
| Acyclic graph | sharing via links | dangling pointers |
| General graph | any links | cycles → GC |

Note: Draw each quickly on the board. Hard link = same inode; soft link = path. Ask: "Why does UNIX forbid hard links to directories?" To avoid cycles.

---

## Contiguous allocation

- Directory: (start, length)
- Block i at **start + i** → fast direct access
- **External fragmentation**, hard to grow
- Fix: **extents** (ext4, NTFS)

LA 1300, 512-B blocks → Q = 2, R = 276

Note: Link to contiguous memory allocation: same first-fit/best-fit and fragmentation story.

---

## Linked allocation and FAT

```text
 jeep: 9 -> 16 -> 1 -> 10 -> 25 -> nil
 FAT:  217 -> 618 -> 339 -> EOF
```

- No external fragmentation, easy growth
- Block i needs **i reads**; fragile pointers
- **FAT**: pointers in one table → cached → fast random access
- 1 GiB / 4 KiB blocks × 4 B = **1 MiB** FAT

Note: With 4-byte pointers, LA 1300 → 508 data bytes per block → third block, byte 288.

---

## Indexed allocation and the inode

```text
 inode: 12 direct | single | double | triple
 single -> k ptrs ; double -> k^2 ; triple -> k^3
```

$$k = \frac{B}{P}, \qquad \text{Max} = (d + k + k^2 + k^3)\,B$$

Note: Small files use only direct pointers; huge files use indirection. Same idea as multilevel page tables.

---

## Worked example: max file size

B = 4 KiB, P = 4 B → k = 1024

| Part | Size |
|---|---|
| 12 direct | 48 KiB |
| single | 4 MiB |
| double | 4 GiB |
| triple | 4 TiB |
| **Total** | **4,402,345,721,856 B ≈ 4 TiB** |

Note: Let students compute each row. Self-check: triple dominates, 2^30 × 2^12 = 2^42 = 4 TiB. With 1 KiB blocks: ≈ 16.06 GiB.

---

## Where is byte X?

| Offset | Logical block | Path | Reads |
|---|---|---|---|
| 40,000 | 9 | direct | 2 |
| 50,000 | 12 | single, entry 0 | 3 |
| 5,000,000 | 1,220 | double, (0, 184) | 4 |

Note: Logical block = floor(X / 4096). Subtract 12, then 1024. Reads assume the inode is not cached.

---

## Free-space management

- **Bitmap**: 1 bit per block (1 = free)
  - 1 TiB / 4 KiB → 2²⁸ bits = **32 MiB**
  - first free = bits/word × zero words + offset
- **Linked list** of free blocks
- **Grouping**: a block lists n free blocks
- **Counting**: (start, count) runs

Note: Example: 16-bit words, 3 zero words, first 1 at offset 3 → block 51.

---

## Protection: access matrix

| | F1 | F3 | Printer | D3 |
|---|---|---|---|---|
| D1 | read | read | | |
| D2 | | | print | switch |
| D3 | | execute | | |
| D4 | read, write | read, write | | |

Rights: **copy (\*)**, **owner**, **control**, **switch**

Note: Read rows aloud: "a process in D2 can print and can switch to D3". Least privilege: give only what is needed.

---

## ACL vs capability list

| | ACL | Capability list |
|---|---|---|
| Stores | a **column** (per object) | a **row** (per domain) |
| Question answered | who can use this file? | what can this domain use? |
| Revocation | easy | hard |
| Example | UNIX rwx, NTFS ACL | file descriptor after open() |

Note: Ask: "Which one does UNIX use?" Both: ACL checked at open(), the fd works like a capability afterwards.

---

## Security threats

| Program threats | System/network threats |
|---|---|
| Trojan horse | Worm (self-spreading) |
| Trap door | Port scanning |
| Logic bomb | DoS / DDoS |
| Buffer overflow | Man-in-the-middle, replay |
| Virus (needs host) | Spoofing, sniffing |

Note: The most-asked viva: virus vs worm. Virus needs a host program and user action; worm spreads by itself (Morris worm, 1988).

---

## Exam patterns

- Max file size from inode layout
- Which pointer / how many reads for offset X
- Bitmap / FAT size
- Compare allocation methods and directory structures
- Access matrix → ACL and capability list
- Virus vs worm vs Trojan

Note: Remind them: write k = B/P first, then each term, then the sum with units.

---

## Summary

- FCB/inode + open-file tables
- Sequential · direct · indexed access
- Tree and acyclic-graph directories; links
- Contiguous · linked/FAT · indexed; Max = (d + k + k² + k³)B
- Bitmap, list, grouping, counting
- Access matrix: ACL = column, capability = row

**Exercise:** 1 KiB blocks, 4-byte pointers, 12 direct + single + double + triple. Find the max file size.

Note: Answer: k = 256. (12 + 256 + 65,536 + 16,777,216) = 16,843,020 blocks × 1,024 B = 17,247,252,480 B ≈ 16.06 GiB.
