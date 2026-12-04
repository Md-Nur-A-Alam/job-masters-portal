# File Systems & Protection

> **In one line:** A file system gives names, structure and persistence to data on disk: files with attributes and operations, accessed sequentially, directly or through an index, organised in directories, stored with contiguous, linked or indexed allocation, with free space tracked by bitmaps or lists; protection (the access matrix, ACLs, capabilities) controls who may do what, and security defends the whole system against threats.
>
> **বাংলায়:** File system ডিস্কের কাঁচা block-গুলোকে নাম, ফোল্ডার আর স্থায়িত্ব দেয়: কোন file কোন block-এ আছে, কোন block ফাঁকা, কে পড়তে বা লিখতে পারবে, সব এর দায়িত্ব। Protection ঠিক করে কে কোন জিনিসে কী করতে পারবে, আর security বাইরের আক্রমণ থেকে সিস্টেম বাঁচায়।

**Learning objectives.** After this lecture you can:

1. Define a file and list its **attributes**, **operations** and the role of the **open-file table**.
2. Explain **sequential, direct (relative) and indexed** access with examples.
3. Compare **single-level, two-level, tree, acyclic-graph and general-graph** directories.
4. Explain **contiguous, linked (and FAT) and indexed** allocation, map a logical address to a disk block, and compute the **maximum file size** for a UNIX inode.
5. Compare free-space methods: **bit vector, linked list, grouping, counting**, and size a bitmap.
6. Represent protection with an **access matrix**, implement it as an **ACL** or a **capability list**, and explain domain switching.
7. Classify **security threats** (program and system/network threats) and basic defences.

**Where it sits.** Below the file system is *Disk scheduling* (which orders the block requests this layer generates). Above it are system calls such as `open()`, `read()` and `write()` from *API & system call*. The inode's indirect blocks are the same multi-level idea as hierarchical page tables in *Paging math*. Protection domains connect to user/kernel mode in *OS services & interrupts*.

## 1. Files: concept, attributes, operations

A **file** is a named collection of related information recorded on secondary storage; from the user's view it is the smallest unit of logical storage. The OS maps files onto physical devices.

### 1.1 Attributes (kept in the directory entry or the file control block)

| Attribute | Meaning |
|---|---|
| **Name** | The human-readable name; the only attribute kept in human form |
| **Identifier** | A unique number inside the file system (e.g. inode number) |
| **Type** | Needed on systems that support types (e.g. by extension or magic number) |
| **Location** | Pointer to the device and the blocks |
| **Size** | Current size (and possibly the maximum) |
| **Protection** | Who may read, write, execute |
| **Timestamps & user ID** | Creation, last modification, last access; owner |

The **file control block (FCB)**, called an **inode** in UNIX, holds these attributes plus the block pointers. In UNIX the directory entry holds only the **name → inode number** mapping.

### 1.2 Operations

**Create, write, read, reposition (seek), delete, truncate**, plus open/close, append, rename, get/set attributes. Others are built from these (copy = create + read + write).

**open()** searches the directory once, copies the FCB into memory and returns a handle, so later calls avoid repeated searches. The OS keeps:

```text
 Per-process open-file table          System-wide open-file table          Disk
 fd | file ptr (offset) | mode  --->  FCB copy | open count  --->   inode + data blocks
  3 | 1024              | r              inode 57 | 2
  4 | 0                 | rw             inode 90 | 1
```

- The **per-process** table holds the current **file pointer** and access mode.
- The **system-wide** table holds the FCB and an **open count**; when the count reaches 0 the entry is removed.
- **File locks:** *shared* (reader) vs *exclusive* (writer); *mandatory* (OS enforces, Windows) vs *advisory* (programs must check, UNIX).

**File types and structure:** extensions (.c, .exe, .pdf) or magic numbers identify types. UNIX treats every file as a plain **sequence of bytes**; the application imposes any structure. Disk I/O happens in **blocks**, so logical records are **packed** into physical blocks, wasting part of the last block (**internal fragmentation**).

> **বাংলায়:** File-এর সব তথ্য (নাম ছাড়া) থাকে FCB বা inode-এ। open() একবার directory খোঁজে, তারপর file descriptor দিয়ে কাজ চলে; প্রতিটা process-এর নিজস্ব file pointer থাকে।

## 2. Access methods

### 2.1 Sequential access

Records are processed **in order**, one after another. `read_next()` reads the next record and advances the pointer; `write_next()` appends. You may `reset` to the beginning or sometimes skip $n$ records. Model: a **tape**. Used by editors, compilers, log processing.

```text
 beginning                       current position                   end
 |-----------------------------------^-----------------------------------|
            <== rewind              read/write ==>
```

### 2.2 Direct (relative) access

The file is a numbered sequence of fixed-length **logical records**; any record can be read or written in any order: `read(n)`, `write(n)` or `position_file(n)` then `read_next()`. Model: a **disk**. Used by databases and airline reservation systems.

Record $n$ of length $L$ starts at byte $n \times L$. Example: records of 100 bytes, record 25 starts at byte 2,500. Sequential access is easy to simulate on direct access (keep a counter `cp`, read `cp`, then `cp = cp + 1`), but simulating direct access on a sequential device is very inefficient.

### 2.3 Indexed access

An **index** holds (key → block pointer) entries. To find a record, search the index (often kept in memory), then go **directly** to the block. For a big file, use a **multi-level index**: a primary index points to secondary index blocks, which point to data. IBM's **ISAM** (indexed sequential access method) is the classic example: a small master index in memory points to disk index blocks, which point to the data blocks.

```text
  index (sorted by key)          relative file
  +-------------+                +-------------------+
  | Ahmed   ->  |--------------> | Ahmed  | CSE | ... |
  | Karim   ->  |---------+      | ...               |
  | Rahim   ->  |---+     +----> | Karim  | EEE | ... |
  +-------------+   +----------> | Rahim  | ME  | ... |
                                 +-------------------+
```

| Method | Access order | Typical device model | Example use |
|---|---|---|---|
| Sequential | In order only | Tape | Logs, compilers |
| Direct | Any record by number | Disk | Databases, reservations |
| Indexed | By key via index, then direct | Disk | Student records by ID, ISAM |

> **বাংলায়:** Sequential = শুরু থেকে একে একে পড়া (tape-এর মতো); Direct = record নম্বর দিয়ে সরাসরি যাওয়া (disk-এর মতো); Indexed = আগে index-এ key খুঁজে তারপর সরাসরি block-এ যাওয়া।

## 3. Directory structures

A **directory** is a symbol table mapping names to FCBs. Operations: search, create, delete, list, rename, traverse the file system. Goals: **efficiency** (find files fast), **naming** (convenient names; two users can use the same name), **grouping** (by property).

### 3.1 The five structures

```text
 Single-level                    Two-level (MFD + one UFD per user)
 [ cat  bo  a  test  data ]      MFD: [ user1 | user2 | user3 ]
                                          |       |
                                    UFD:[cat a] [a test]   <- same name 'a' allowed

 Tree-structured                 Acyclic graph (shared subdirectory/file)
        root                            root
       /  |  \                         /     \
    bin  usr  home                  alice    bob
          |    |  \                    \     /
         lib  ann  joe                 project      <- shared via link
                    |
                  prog.c

 General graph: links may create cycles (alice/x -> root) -> needs garbage collection
```

| Structure | Strength | Weakness |
|---|---|---|
| **Single-level** | Simplest; fast to implement | Unique names across all users; no grouping |
| **Two-level** (MFD + UFDs) | Users isolated; same file name allowed for different users; path = user name + file name | No grouping inside a user; sharing is awkward |
| **Tree** | Grouping; **absolute and relative path names**; current directory | No sharing of a file between directories |
| **Acyclic graph** | Sharing through **links** (hard or symbolic) | Same file has several names (aliasing); deletion must handle **dangling pointers** (use reference counts) |
| **General graph** | Any linking | **Cycles**: traversal may loop forever; deleting needs **garbage collection**; usually avoided by forbidding hard links to directories |

**Hard link vs symbolic (soft) link:**

| | Hard link | Symbolic link |
|---|---|---|
| Points to | The same **inode** | A **path name** (a small file holding a path) |
| Across file systems | No | Yes |
| To directories | Usually forbidden (prevents cycles) | Allowed |
| After target deleted | Data still exists while link count > 0 | **Dangling** link |

**Mounting:** a file system must be **mounted** at a **mount point** (an empty directory) before use; the OS checks it contains a valid file system and records it in the mount table.

> **বাংলায়:** Tree structure-এ folder-এর ভেতর folder, কিন্তু share করা যায় না; acyclic graph-এ link দিয়ে share করা যায় কিন্তু cycle হয় না; general graph-এ cycle হতে পারে, তাই garbage collection লাগে।

## 4. Allocation methods

How are a file's blocks placed on disk? Three methods; each has a block-mapping rule you must be able to compute.

### 4.1 Contiguous allocation

Each file occupies a **set of consecutive blocks**. The directory stores **(start, length)**.

```text
 directory: file  start  length        disk blocks
            count   0      2           0[c] 1[c] 2[ ] 3[ ]
            tr     14      3           ...
            mail   19      6           14[t] 15[t] 16[t] ... 19[m] ... 24[m]
```

- **Access:** both sequential and **direct** are fast: block $i$ of the file is at `start + i`; minimal seeks.
- **Problems:** **external fragmentation** (needs compaction), finding space (first fit / best fit, as in contiguous memory allocation), and **file growth**: size must be known in advance. Fix: **extents** (a contiguous chunk plus a link to the next extent), used by ext4, NTFS.

**Mapping (block size 512 bytes):** logical address LA → $Q = \lfloor LA/512 \rfloor$, $R = LA \bmod 512$. Block = start + Q, offset = R. Example: LA = 1,300 → Q = **2**, R = **276**: byte 276 of block start + 2.

### 4.2 Linked allocation

Each file is a **linked list of blocks** that may be anywhere; each block stores a pointer to the next. Directory stores **first and last** block.

```text
 directory: jeep  start 9  end 25
   9 --> 16 --> 1 --> 10 --> 25 --> -1 (nil)
```

- **No external fragmentation**, files grow freely, no compaction.
- **Only sequential access is efficient:** reaching block $i$ needs $i$ disk reads.
- **Pointer overhead** in every block (e.g. 4 bytes of 512); **reliability**: one damaged pointer loses the rest of the file. **Clusters** (several blocks per link) reduce overhead but add internal fragmentation.

**Mapping (512-byte blocks, 4-byte pointer at the start of each block):** each block holds 508 data bytes. LA = 1,300 → Q = ⌊1300/508⌋ = **2**, R = 1300 − 1016 = 284. So follow the chain to the **third** block (index 2) and read byte 284 + 4 = **288** of that block. (With a 1-byte pointer, as in Silberschatz, divide by 511 and the displacement is R + 1.)

**FAT (File Allocation Table)**, used by MS-DOS and FAT32: the next-pointers are removed from the data blocks and stored together in a table at the start of the volume, one entry per block; the directory gives the first block. Random access becomes possible by following the chain **in the FAT** (which can be cached in memory). Size: a 1 GiB volume with 4 KiB blocks has $2^{30}/2^{12} = 262{,}144$ blocks; with 4-byte entries the FAT is $262{,}144 \times 4 =$ **1 MiB**.

```text
 directory: test  start 217
   FAT index:  217 -> 618 ;  618 -> 339 ;  339 -> EOF
```

### 4.3 Indexed allocation

All pointers of a file are brought together into an **index block**; entry $i$ points to block $i$. Directory stores the **index block address**.

- **Direct access without external fragmentation.**
- Wastes an index block even for tiny files (pointer overhead higher than linked for small files).
- **Large files:** *linked scheme* (chain index blocks), *multilevel index* (index of index blocks) or the **combined scheme** of the UNIX inode.

### 4.4 The UNIX inode (combined scheme)

```text
            inode
   +-----------------------+
   | mode, owner, size,    |
   | timestamps, link count|
   +-----------------------+
   | direct 0  ------------+--> data
   | direct 1  ------------+--> data
   |   ...                 |
   | direct 11 ------------+--> data
   +-----------------------+
   | single indirect ------+--> [index: k pointers] --> k data blocks
   | double indirect ------+--> [index] --> k x [index] --> k^2 data blocks
   | triple indirect ------+--> [index] --> [index] --> [index] --> k^3 data blocks
   +-----------------------+
```

With block size $B$ and pointer size $P$, one index block holds $k = B/P$ pointers. With $d$ direct pointers:

$$\text{Max file size} = (d + k + k^2 + k^3) \times B$$

### 4.5 Worked numerical: maximum file size

**Problem.** Block size 4 KiB, disk block pointer 4 bytes, 12 direct pointers plus single, double and triple indirect. Find the maximum file size.

1. $k = 4096 / 4 = 1024$ pointers per block.
2. Contributions:

| Part | Blocks | Bytes |
|---|---|---|
| 12 direct | 12 | 12 × 4 KiB = **48 KiB** (49,152 B) |
| Single indirect | 1,024 | 1,024 × 4 KiB = **4 MiB** |
| Double indirect | 1,024² = 1,048,576 | **4 GiB** |
| Triple indirect | 1,024³ = 1,073,741,824 | **4 TiB** |
| **Total** | **1,074,791,436 blocks** | **4,402,345,721,856 B ≈ 4 TiB** (4.0039 TiB) |

**Self-check:** the triple-indirect term dominates: $k^3 B = 2^{30} \times 2^{12} = 2^{42}$ B = 4 TiB.

**Variants (all computed by script):**

| Block | Pointer | Direct | Indirect levels | Max file size |
|---|---|---|---|---|
| 1 KiB | 4 B ($k$=256) | 12 | single, double, triple | 16,843,020 blocks = 17,247,252,480 B **≈ 16.06 GiB** |
| 1 KiB | 4 B | 10 | single, double, triple | 16,843,018 blocks ≈ **16.06 GiB** |
| 4 KiB | 4 B | 12 | single, double only | 1,049,612 blocks = 4,299,210,752 B **≈ 4 GiB** |
| 4 KiB | 8 B ($k$=512) | 12 | single, double, triple | 134,480,396 blocks **≈ 513 GiB** |
| 8 KiB | 4 B ($k$=2048) | 12 | single, double, triple | **≈ 64 TiB** (64.03 TiB) |

Note how a **larger pointer** (8 B) **shrinks** the maximum file size, because each index block holds fewer pointers. In practice the maximum may also be limited by the size field or the number of addressable blocks ($2^{32}$ blocks × 4 KiB = 16 TiB with 32-bit pointers).

### 4.6 Which pointer holds a given byte? (4 KiB blocks, 4-byte pointers, 12 direct)

Logical block number = ⌊offset / 4096⌋.

| Byte offset | Logical block | Reached through | Disk reads (inode not cached) |
|---|---|---|---|
| 40,000 | 9 | direct pointer 9 | inode + data = **2** |
| 50,000 | 12 | single indirect, entry 0 | inode + index + data = **3** |
| 5,000,000 | 1,220 | double indirect: 1220 − 12 − 1024 = 184 → outer entry 0, inner entry 184 | inode + 2 index + data = **4** |
| Beyond 4 GiB + 4 MiB + 48 KiB | ≥ 1,049,612 | triple indirect | **5** |

| Method | External fragmentation | Direct access | Growth | Overhead |
|---|---|---|---|---|
| Contiguous | **Yes** | **Fast** (start + i) | Hard | Least |
| Linked | No | **Slow** (i reads) | Easy | Pointer per block |
| FAT | No | Good if FAT cached | Easy | Table |
| Indexed | No | Fast | Easy | Index block per file |

> **Key idea:** Small files use only direct pointers (fast, one read after the inode); huge files are possible through indirection. That is why UNIX chose the combined scheme.
>
> **বাংলায়:** k = block size ÷ pointer size। সর্বোচ্চ file size = (direct + k + k² + k³) × block size। pointer বড় হলে k কমে যায়, তাই সর্বোচ্চ file size-ও কমে।

## 5. Free-space management

The file system keeps a **free-space list** (not always a list) of free blocks.

### 5.1 Bit vector (bitmap)

One bit per block: in Silberschatz's convention **1 = free, 0 = allocated**.

```text
 blocks:  0 1 2 3 4 5 6 7 8 9 ...
 bits:    0 0 1 1 1 1 0 0 1 1 ...    (blocks 2,3,4,5,8,9 are free)
```

- Finding the first free block is fast with word operations: **block number = (bits per word) × (number of 0-valued words) + offset of first 1 bit**. Example: 16-bit words, the first 3 words are all 0, the 4th word's first 1 is at offset 3 → block $16 \times 3 + 3 =$ **51**.
- Size: **1 TiB disk, 4 KiB blocks** → $2^{40}/2^{12} = 2^{28}$ blocks → $2^{28}$ bits $= 2^{25}$ bytes $=$ **32 MiB** of bitmap. A 64 GiB disk with 4 KiB blocks needs **2 MiB**. Efficient only if the bitmap fits in memory.

### 5.2 Linked list

Link free blocks together, keep a pointer to the first. No wasted space, but traversing the list needs one I/O per block (rarely needed: usually we take the first free block). FAT includes free-block accounting in the table itself.

### 5.3 Grouping

The first free block stores the addresses of $n$ free blocks; the first $n-1$ are free, the last holds the next $n$ addresses. Many free blocks can be found quickly.

### 5.4 Counting

Store **(first free block, count)** pairs, because contiguous runs of free blocks are common (especially with contiguous or extent allocation). The list is shorter. Can be kept in a balanced tree.

Other topics in this area: **space maps** (ZFS, per-metaslab logs of alloc/free), **TRIM** for SSDs (tell the device which blocks are free), journaling/log-structured file systems for crash consistency.

> **বাংলায়:** Bitmap-এ প্রতিটা block-এর জন্য একটা bit; 1 TiB disk ও 4 KiB block হলে bitmap লাগে 32 MiB। Counting পদ্ধতি টানা free block-গুলোকে (শুরু, সংখ্যা) জোড়া হিসেবে রাখে।

## 6. Protection

**Protection** is the *internal* problem: controlling access by processes and users to resources defined by the computer system. **Security** is the *external* problem: defending the system against attacks. Mechanism vs policy: protection provides **mechanisms**; administrators and users set **policies**.

**Principles:** **least privilege** (give each program, user and system just enough privilege to do its job), **need-to-know** (at any time a process can access only what it currently needs), **separation of duties**, **defence in depth**.

### 6.1 Domains

A **domain** is a set of **access rights**, each written ⟨object, rights-set⟩, e.g. ⟨file F, {read, write}⟩. A process runs in one domain at a time. In UNIX a domain is associated with the **user ID**; domain switching happens through the **setuid** bit (the program runs with the owner's ID) or `sudo`. Hardware **protection rings** (ring 0 = kernel ... ring 3 = user on x86) are nested domains.

### 6.2 The access matrix

Rows = **domains**, columns = **objects**, entry `access(i, j)` = the operations a process in domain $D_i$ may perform on object $O_j$.

| Domain \ Object | F1 | F2 | F3 | Printer | D1 | D2 | D3 |
|---|---|---|---|---|---|---|---|
| **D1** | read | | read | | | switch | |
| **D2** | | | | print | | | switch, control |
| **D3** | | read | execute | | | | |
| **D4** | read, write | | read, write | | switch | | |

Reading it:

- A process in **D2** can only print; it can **switch** to D3, then read F2 and execute F3.
- A process in **D4** can read and write F1 and F3, and switch to D1.

**Special rights** that make the matrix itself controllable:

| Right | Meaning |
|---|---|
| **switch** | Column for a domain: a process may move from $D_i$ to $D_j$ |
| **copy** (`*`, e.g. `read*`) | The right can be copied to other domains in the **same column** (variants: *transfer* removes it from the source; *limited copy* copies without the `*`) |
| **owner** | The owner of an object may add or remove any right in that object's **column** |
| **control** | Applies to domain objects: $D_i$ with *control* on $D_j$ may remove rights from row $D_j$ |

The access matrix is a **model**; stored naively it is huge and **sparse**. Implementations:

| Implementation | Idea | Pros | Cons |
|---|---|---|---|
| **Global table** | List of ⟨domain, object, rights⟩ triples | Simple | Very large; hard to group |
| **Access list (ACL)** — store each **column** | Each object keeps ⟨domain/user, rights⟩ pairs (plus a default) | Matches users' view ("who may use my file?"); easy to revoke | Checking "what can domain D access?" means scanning all objects; lists can be long |
| **Capability list** — store each **row** | Each domain keeps ⟨object, rights⟩ *capabilities*, unforgeable tickets kept by the OS | Fast check: possession = permission; good for distribution | **Revocation is hard** (capabilities are spread around); "who can access object O?" is hard |
| **Lock–key** | Objects have locks (bit patterns); domains have keys; access if a key matches a lock | Compromise; revocation by changing locks | Key management |

Most systems combine them: an **ACL is checked on `open()`**, and the returned file descriptor acts as a **capability** for later reads and writes.

**UNIX simplification:** three classes (**owner, group, others**) × three rights (**r, w, x**) = 9 bits, e.g. `rwxr-x---` = 750. Windows NTFS uses full ACLs with allow and deny entries.

**Revocation of capabilities:** reacquisition, back-pointers, indirection (capability points into a global table), keys (master key changed to revoke). ACL revocation is just deleting an entry.

### 6.3 Language-based protection

Protection can also be enforced by compilers and runtimes (e.g. the Java **sandbox**, stack inspection), which can be finer grained than the OS.

> **বাংলায়:** Access matrix-এ সারি = domain, কলাম = object। কলাম ধরে সংরক্ষণ করলে ACL (প্রতিটা file-এর সাথে কে কী পারবে), সারি ধরে সংরক্ষণ করলে capability list (প্রতিটা domain-এর কাছে "টিকিট")।

## 7. Security and threats

The system is **secure** if its resources are used and accessed as intended under all circumstances. Security violations: **breach of confidentiality, integrity, availability**, theft of service and denial of service. Methods include **masquerading** (pretending to be someone else), **replay attack**, **man-in-the-middle**, and **session hijacking**. Defence works at four levels: **physical, human** (social engineering, phishing), **operating system**, and **network**. A chain is only as strong as its weakest link.

### 7.1 Program threats

| Threat | What it is |
|---|---|
| **Trojan horse** | A program that appears useful but misuses the rights of the user who runs it (e.g. a fake login screen that steals passwords) |
| **Trap door / backdoor** | A hidden entry point left by the designer that bypasses normal security; can even be inserted by a compiler |
| **Logic bomb** | Code that does harm only when a condition is met (a date, an employee's removal from payroll) |
| **Stack / buffer overflow** | Writing beyond a buffer to overwrite the return address and run injected code; the most common way to gain unauthorised access |
| **Virus** | A code fragment that **attaches itself to a legitimate program** and needs a host and user action to spread (file, boot-sector, macro, polymorphic, stealth, multipartite, armored) |
| **Ransomware / spyware** | Encrypts data for ransom / secretly collects information |

### 7.2 System and network threats

| Threat | What it is |
|---|---|
| **Worm** | A **standalone** program that **spreads by itself** over the network, using spawning (e.g. the 1988 Morris worm exploited `finger`, `sendmail`, `rsh`) |
| **Port scanning** | Probing ports to find vulnerable services; a prelude to attack |
| **Denial of service (DoS / DDoS)** | Overloading a target so legitimate users cannot use it; DDoS uses many compromised machines (a botnet) |
| **Man-in-the-middle, replay, sniffing, spoofing** | Network-level interception and impersonation |

**Virus vs worm** is the most-asked viva question: a virus needs a host program and user action; a worm is self-contained and self-propagating.

### 7.3 Defences (one line each)

- **Authentication:** passwords (stored as **salted hashes**), one-time passwords, multi-factor, biometrics.
- **Cryptography:** symmetric (AES) and asymmetric (RSA) encryption, digital signatures, TLS.
- **Least privilege, sandboxing,** code signing, ASLR and non-executable stacks against overflows.
- **Firewalls**, intrusion detection/prevention (signature-based and anomaly-based), antivirus.
- **Auditing and logging**, patches, security policy and user training.
- **Classification:** the US *Orange Book* (TCSEC) levels D, C1, C2, B1, B2, B3, A1.

> **বাংলায়:** Virus অন্য program-এর গায়ে লেগে থাকে আর ছড়াতে user-এর সাহায্য লাগে; worm নিজেই network দিয়ে ছড়ায়। Trojan horse দেখতে ভালো program কিন্তু ভেতরে ক্ষতিকর কাজ করে।

## 8. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "Max file size with d direct + indirect pointers" | $k = B/P$; $(d + k + k^2 + k^3)B$; show each term |
| "Which block / how many disk accesses for offset X?" | Logical block ⌊X/B⌋, subtract direct, then k, then k² |
| "Map logical address under contiguous / linked" | Q, R from division by B (or B − pointer size) |
| "Bitmap size" | (disk size / block size) bits ÷ 8 |
| "FAT size" | number of blocks × entry size |
| "First free block from bitmap" | bits per word × zero words + offset |
| "Draw/explain an access matrix; implement as ACL and capability" | Columns → ACLs, rows → capability lists |
| "Compare allocation methods / directory structures" | Tables in Sections 3 and 4 |
| "Differentiate virus/worm/Trojan" | Section 7 |

## 9. Common mistakes

- Forgetting that pointers per block $k = B/P$, and using $B$ itself.
- Adding the triple-indirect term as $3k$ instead of $k^3$.
- Mixing KB/KiB: in OS numericals 1 KB normally means 1,024 bytes; say so.
- In linked mapping, dividing by the full block size instead of the data part.
- Saying linked allocation suffers from external fragmentation (it does not) or that contiguous allocation does not (it does).
- Calling an ACL a row of the matrix; it is a **column**. A capability list is a **row**.
- Confusing protection (internal, mechanism) with security (external threats).
- Calling a worm a virus.

## 10. Viva quick answers

- **What is an inode?** The UNIX file control block: attributes and block pointers, but not the name.
- **Where is the file name stored in UNIX?** In the directory entry, mapped to the inode number.
- **Why open() before read()?** To search the directory once and cache the FCB in the open-file table.
- **Sequential vs direct access?** In order like a tape vs any record by number like a disk.
- **Which allocation suffers external fragmentation?** Contiguous.
- **Why is linked allocation bad for direct access?** Reaching block i needs i reads.
- **What does FAT improve over linked allocation?** Pointers are in one cached table, so random access is fast.
- **Max file size, 4 KiB blocks, 4-byte pointers, 12 direct + 3 indirect?** About 4 TiB.
- **ACL vs capability list?** Column (per object) vs row (per domain) of the access matrix.
- **Hard vs soft link?** Same inode vs a file containing a path.
- **Virus vs worm?** A virus needs a host and user action; a worm spreads itself.
- **Principle of least privilege?** Give every subject only the rights it needs, only while it needs them.

## Summary

- File = named persistent data; attributes in the FCB/inode; open-file tables avoid repeated directory searches.
- Access: **sequential** (tape), **direct** (disk, record $n$ at $nL$), **indexed** (key → block).
- Directories: single, two-level, tree, acyclic graph (links, dangling pointers), general graph (cycles, garbage collection).
- Allocation: **contiguous** (fast, external fragmentation), **linked/FAT** (no fragmentation, slow random access), **indexed/inode**. Max file size $= (d + k + k^2 + k^3)B$; 4 KiB/4 B/12 direct → **≈ 4 TiB**.
- Free space: bitmap (1 TiB / 4 KiB → **32 MiB**), linked list, grouping, counting.
- Protection: domains, **access matrix**, ACL (column) vs capability (row), least privilege. Security: Trojan, trap door, logic bomb, overflow, virus, worm, DoS.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapters "File-System Interface", "File-System Implementation", "Protection" and "Security"; Tanenbaum & Bos, *Modern Operating Systems*, "File Systems" and "Security"; Stallings, *Operating Systems*, "File Management".
