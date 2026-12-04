# Virtualisation, Cloud & Multiprocessor Systems

> **In one line:** Virtualisation lets one physical machine pretend to be many (a hypervisor runs several guest OSs, or containers share one kernel); cloud computing sells that capacity as IaaS, PaaS or SaaS over a network; and multiprocessor, multicomputer and distributed systems put many CPUs to work on one job, with Flynn's taxonomy as the classic way to classify them.
>
> **বাংলায়:** Virtualisation দিয়ে একটা physical computer-কে অনেকগুলো আলাদা computer-এর মতো ব্যবহার করা যায়; cloud সেই ক্ষমতা internet-এর মাধ্যমে ভাড়া দেয়; আর multiprocessor বা distributed system অনেক CPU একসাথে একটা কাজে লাগায়।

**Learning objectives.** After this lecture you can:

1. Define virtualisation and classify it: **full, para-, hardware-assisted**, and by resource (server, storage, network, desktop, application, OS-level).
2. Compare **Type 1 (bare-metal)** and **Type 2 (hosted)** hypervisors, and explain trap-and-emulate, binary translation and the Popek–Goldberg requirements.
3. Compare **containers and virtual machines** in isolation, start-up time, size and use.
4. Explain the cloud **service models (IaaS, PaaS, SaaS)**, **deployment models** and the NIST essential characteristics.
5. Compare **SMP vs AMP**, **UMA vs NUMA**, and **multiprocessor vs multicomputer vs distributed systems**.
6. Classify architectures with **Flynn's taxonomy** and estimate speed-up with **Amdahl's law**.

**Where it sits.** This topic extends *Socket communication & virtual machine* (the VM concept) and *Types of OS* (multiprocessor, distributed, real-time). Hypervisors depend on user/kernel mode from *OS services & interrupts* and on page tables from *Paging math* (nested/extended page tables). Multiprocessor scheduling builds on *CPU scheduling basics*, and shared-memory multiprocessors need the locks of *Process synchronisation*.

## 1. Virtualisation: the idea

**Virtualisation** abstracts the hardware of a single computer (CPU, memory, disk, network) into several **execution environments**, each of which believes it has its own machine. The software layer that does this is the **virtual machine monitor (VMM)**, or **hypervisor**. Each environment is a **virtual machine (VM)** running a **guest OS**; the real machine is the **host**.

```text
   +---------+---------+---------+
   |  App A  |  App B  |  App C  |
   +---------+---------+---------+
   | Guest OS| Guest OS| Guest OS|      each VM: virtual CPU, memory, disk, NIC
   | (Linux) |(Windows)| (BSD)   |
   +---------+---------+---------+
   |   Hypervisor / VMM          |      multiplexes and isolates
   +-----------------------------+
   |   Hardware (CPU, RAM, I/O)  |
   +-----------------------------+
```

**History:** IBM **VM/370** (1972) ran many copies of CMS on one mainframe. VMware (1998) brought it to x86 with binary translation; Intel **VT-x** and AMD **AMD-V** (2005–06) added hardware support.

**Benefits:**

- **Isolation:** a crash or virus in one VM does not affect others (also used for security sandboxes).
- **Consolidation:** many lightly loaded servers become VMs on fewer hosts, saving power, space and cost. Example: 20 servers each 10% busy carry 2.0 servers of load; at a 70% target utilisation that fits on $\lceil 2.0 / 0.7 \rceil =$ **3 hosts**.
- **Snapshots, cloning and live migration** (move a running VM between hosts with little downtime).
- Run **several OSs** on one machine: testing, legacy software, teaching labs.
- Foundation of **cloud computing**.

**Popek and Goldberg (1974)** stated the three properties of a VMM: **fidelity** (programs behave as on real hardware), **performance** (most instructions run directly on the CPU), and **safety/resource control** (the VMM controls all resources). Their theorem: a machine is efficiently virtualisable if all **sensitive instructions** are a subset of **privileged instructions** (so they trap). Classic x86 broke this (e.g. `POPF` silently ignored the interrupt flag in user mode instead of trapping), which is why early x86 virtualisation needed binary translation.

> **বাংলায়:** Hypervisor হলো সেই software যে একটা আসল হার্ডওয়্যারকে ভাগ করে অনেকগুলো VM বানায়, আর প্রতিটা VM ভাবে সে পুরো একটা computer পেয়েছে।

## 2. Types of virtualisation

### 2.1 By technique (how the CPU is virtualised)

| Technique | How it works | Guest OS modified? | Example |
|---|---|---|---|
| **Full virtualisation (trap-and-emulate)** | Guest kernel runs in user mode; privileged instructions **trap** to the VMM, which **emulates** them | No | IBM VM/370 |
| **Full virtualisation with binary translation** | VMM scans guest kernel code and rewrites the troublesome instructions on the fly, caching the translations | No | Early VMware Workstation on x86 |
| **Paravirtualisation** | Guest OS is **modified** to call the hypervisor directly (**hypercalls**) instead of executing sensitive instructions | **Yes** | Xen (original), virtio drivers |
| **Hardware-assisted** | CPU adds a new mode (VMX root / non-root, "ring −1"); sensitive instructions cause **VM exits** to the hypervisor; nested/extended page tables (**EPT/NPT**) translate guest memory in hardware | No | KVM, Hyper-V, modern VMware, Xen HVM |
| **Emulation** | Every guest instruction is interpreted for a **different** CPU architecture | No | QEMU (TCG), running ARM code on x86 |

Virtualisation vs emulation: virtualisation runs guest code **natively** on the same ISA (fast); emulation translates a **different** ISA (slow but portable).

### 2.2 By the resource virtualised

| Kind | What is abstracted | Example |
|---|---|---|
| **Server / hardware** | Whole machine | VMware ESXi, KVM |
| **OS-level (containers)** | The OS kernel's view (process tree, file system, network) | Docker, LXC, Solaris Zones, FreeBSD jails |
| **Storage** | Many disks appear as one pool | SAN, LVM, RAID, Ceph |
| **Network** | Virtual switches, VLANs, SDN | Open vSwitch, VXLAN |
| **Desktop (VDI)** | A desktop runs in the data centre, shown remotely | Citrix, Windows 365 |
| **Application / runtime** | A process-level virtual machine | **JVM**, .NET CLR, Wine |
| **Memory** | Virtual memory itself is a virtualisation of RAM | Paging |

**Process VM vs system VM:** a **system VM** imitates a full machine and runs a whole OS; a **process VM** (JVM) runs one program on an abstract machine and disappears when the program ends.

> **বাংলায়:** Full virtualisation-এ guest OS না বদলেই চলে; paravirtualisation-এ guest OS-কে বদলে hypervisor-কে সরাসরি ডাকতে হয় (hypercall); আর hardware-assisted-এ CPU নিজেই VT-x/AMD-V দিয়ে সাহায্য করে।

## 3. Hypervisors: Type 1 and Type 2

```text
   Type 1 (bare-metal / native)         Type 2 (hosted)
   +------+------+------+               +------+------+
   | VM 1 | VM 2 | VM 3 |               | VM 1 | VM 2 |   other host apps
   +------+------+------+               +------+------+   +-----------+
   |    Hypervisor      |               |  Hypervisor (an app)        |
   +--------------------+               +-----------------------------+
   |     Hardware       |               |  Host OS (Windows/Linux/mac)|
   +--------------------+               +-----------------------------+
                                        |  Hardware                   |
                                        +-----------------------------+
```

| | **Type 1 (bare-metal)** | **Type 2 (hosted)** |
|---|---|---|
| Runs on | Directly on hardware | On top of a host OS, as an application |
| Performance | Higher (no host OS layer) | Lower (requests pass through the host OS) |
| Security / isolation | Stronger, smaller attack surface | Depends on host OS |
| Device drivers | Its own, or a privileged VM (Xen dom0) | Uses the host OS's drivers |
| Typical use | Data centres, cloud | Desktops, students, developers |
| Examples | VMware ESXi, Microsoft Hyper-V, Xen, KVM (Linux kernel module turns Linux into a Type 1) | Oracle VirtualBox, VMware Workstation/Fusion, Parallels Desktop, QEMU (without KVM) |

KVM is often called Type 1 because the hypervisor is inside the Linux kernel, even though Linux is also a general-purpose OS; say so if asked.

### 3.1 How a hypervisor virtualises each resource

- **CPU:** each VM gets **virtual CPUs (vCPUs)**, scheduled onto physical cores like threads. **Overcommitment** (more vCPUs than cores) is common. **Lock-holder preemption** and "steal time" are issues.
- **Memory:** guest virtual → guest physical → host physical. Done in software by **shadow page tables** or in hardware by **nested page tables (EPT/NPT)**. Overcommit tools: **ballooning** (a driver in the guest "inflates" to make the guest give back pages), **page sharing / deduplication** (identical pages stored once), and hypervisor swapping.
- **I/O:** **emulated** devices (slow but compatible), **paravirtual** drivers (virtio), or **device pass-through** with an IOMMU and **SR-IOV** (near-native speed).
- **Live migration:** pre-copy memory pages while the VM runs, re-send dirtied pages, then a short stop-and-copy of the rest.

Sizing example: a 64 GB host reserving 4 GB for the hypervisor can hold $(64 - 4)/4 =$ **15** VMs of 4 GB each without memory overcommitment.

> **বাংলায়:** Type 1 hypervisor সরাসরি হার্ডওয়্যারের উপর চলে (ESXi, Hyper-V, Xen); Type 2 একটা সাধারণ OS-এর উপর app হিসেবে চলে (VirtualBox, VMware Workstation)। Data centre-এ Type 1, ছাত্রদের ল্যাপটপে Type 2।

## 4. Containers vs virtual machines

A **container** is an isolated group of processes that **shares the host kernel**. Linux builds containers from two kernel features:

- **Namespaces** isolate what a process can *see*: PID, mount, network, UTS (hostname), IPC, user, cgroup.
- **Control groups (cgroups)** limit what a process can *use*: CPU, memory, I/O.

Images are built from **layered union file systems** (OverlayFS), so many containers share base layers. Docker packages and runs them; **Kubernetes** orchestrates many containers across many machines.

```text
     Virtual machines                         Containers
 +-------+-------+-------+            +-------+-------+-------+
 | App   | App   | App   |            | App   | App   | App   |
 | Bins  | Bins  | Bins  |            | Bins  | Bins  | Bins  |
 |GuestOS|GuestOS|GuestOS|            +-------+-------+-------+
 +-------+-------+-------+            | Container engine      |
 |      Hypervisor       |            | (Docker / containerd) |
 +-----------------------+            +-----------------------+
 |  Host OS (optional)   |            |  Host OS (one kernel) |
 +-----------------------+            +-----------------------+
 |       Hardware        |            |       Hardware        |
 +-----------------------+            +-----------------------+
```

| | **Virtual machine** | **Container** |
|---|---|---|
| Virtualises | Hardware | The OS (kernel view) |
| Kernel | Each VM has its **own** kernel | **Shares** the host kernel |
| Different OS possible? | Yes (Windows VM on Linux host) | Only same kernel family (Linux containers need a Linux kernel) |
| Size | Gigabytes | Megabytes |
| Start-up | Tens of seconds to minutes (OS boots) | Milliseconds to seconds (just processes) |
| Isolation | **Strong** (hardware boundary) | Weaker (a kernel bug can affect all containers) |
| Density | Tens per host | Hundreds or more per host |
| Typical use | Multi-tenant cloud, mixed OSs, strong isolation | Microservices, CI/CD, reproducible deployment |

Hybrids exist: **lightweight VMs** (AWS Firecracker microVMs, Kata Containers) give container speed with VM isolation; **gVisor** adds a user-space kernel. Containers are often run **inside** VMs in the cloud.

> **Key idea:** A VM virtualises the **hardware**; a container virtualises the **operating system**. That single sentence answers most viva questions on this point.
>
> **বাংলায়:** প্রতিটা VM-এর নিজের kernel থাকে, তাই ভারী কিন্তু বেশি নিরাপদ; container সব host kernel ভাগ করে নেয়, তাই হালকা ও দ্রুত, কিন্তু isolation কম।

## 5. Cloud computing

**NIST definition (paraphrased):** cloud computing is a model for convenient, on-demand network access to a shared pool of configurable computing resources (networks, servers, storage, applications, services) that can be provisioned and released quickly with minimal management effort.

### 5.1 Five essential characteristics (NIST)

1. **On-demand self-service:** get resources without human interaction with the provider.
2. **Broad network access:** available over the network from phones, laptops, etc.
3. **Resource pooling:** multi-tenant; location of resources is abstracted.
4. **Rapid elasticity:** scale out and in quickly, often automatically.
5. **Measured service:** usage is metered; **pay-as-you-go**.

### 5.2 Service models

```text
              On-premises   IaaS        PaaS        SaaS
 Application   [you]        [you]       [you]       [provider]
 Data          [you]        [you]       [you]       [provider]
 Runtime       [you]        [you]       [provider]  [provider]
 Middleware    [you]        [you]       [provider]  [provider]
 OS            [you]        [you]       [provider]  [provider]
 Virtualisation[you]        [provider]  [provider]  [provider]
 Servers       [you]        [provider]  [provider]  [provider]
 Storage       [you]        [provider]  [provider]  [provider]
 Networking    [you]        [provider]  [provider]  [provider]
```

| Model | You get | You manage | Examples | Typical user |
|---|---|---|---|---|
| **IaaS** (Infrastructure) | Virtual machines, storage, networks | OS, runtime, apps, data | AWS EC2, Google Compute Engine, Azure VMs, DigitalOcean | System administrators |
| **PaaS** (Platform) | A runtime/platform to deploy code | Apps and data only | Google App Engine, Heroku, Azure App Service, AWS Elastic Beanstalk | Developers |
| **SaaS** (Software) | A finished application | Only your data and settings | Gmail, Google Docs, Microsoft 365, Salesforce, Zoom | End users |

Newer labels: **FaaS / serverless** (AWS Lambda: upload a function, pay per call), **CaaS** (containers as a service), **DBaaS**. Memory aid: IaaS = renting a **plot of land**, PaaS = renting a **furnished flat**, SaaS = staying in a **hotel**.

### 5.3 Deployment models

| Model | Who uses it | Example |
|---|---|---|
| **Public** | Anyone; provider owns it | AWS, Azure, Google Cloud |
| **Private** | One organisation (on or off premises) | A bank's OpenStack cloud |
| **Community** | Several organisations with shared concerns | A cloud shared by universities |
| **Hybrid** | Mix of two or more, with portability between them | Private for sensitive data, public for bursts |

**Advantages:** no capital cost, elasticity, global reach, managed reliability. **Concerns:** security and data sovereignty, vendor lock-in, network dependence, unpredictable bills, multi-tenancy side channels. **Related:** *edge/fog computing* moves computation closer to users; *grid computing* links many organisations' computers for large jobs.

> **বাংলায়:** IaaS-এ VM ভাড়া পাওয়া যায় (OS নিজে চালাতে হয়), PaaS-এ শুধু code দিলেই চলে, SaaS-এ সরাসরি তৈরি software ব্যবহার করা যায় (Gmail)। Public, private, community, hybrid হলো deployment model।

## 6. Multiprocessor systems

A **multiprocessor (parallel or tightly coupled) system** has two or more CPUs that **share memory, the bus and usually the clock and I/O**, under one OS. Advantages: **increased throughput**, **economy of scale** (share peripherals and power supplies), **increased reliability** (graceful degradation / fault tolerance).

### 6.1 SMP vs AMP

```text
 SMP (symmetric)                       AMP (asymmetric, master-slave)
 +------+ +------+ +------+            +--------+   assigns work   +------+ +------+
 | CPU0 | | CPU1 | | CPU2 |            | Master | ---------------> | CPU1 | | CPU2 |
 | regs | | regs | | regs |            | (runs  |                  | user | | user |
 | cache| | cache| | cache|            |  OS)   |                  | code | | code |
 +--+---+ +--+---+ +--+---+            +---+----+                  +--+---+ +--+---+
    +--------+--------+                    +-----------+--------------+-------+
        shared memory                                shared memory
```

| | **SMP (symmetric)** | **AMP (asymmetric)** |
|---|---|---|
| Role of CPUs | All are **peers**; each runs the OS and user processes | One **master** runs the OS and schedules; **slaves** run assigned tasks or predefined jobs |
| Scheduling | Each CPU self-schedules (common or per-CPU ready queues) | Master decides for all |
| Kernel data access | Many CPUs at once → needs **locks**, careful synchronisation | Only the master → simple |
| Bottleneck / failure | No single bottleneck | Master is a bottleneck and single point of failure |
| Examples | Windows, Linux, macOS on multicore PCs | Early multiprocessors; embedded SoCs (an application core plus a real-time core); GPUs controlled by a CPU |

Related terms: **multicore** (several cores on one chip, faster on-chip communication and lower power; to the OS each core is a CPU), **hardware threads / hyper-threading** (SMT: one core presents two logical CPUs), and **heterogeneous multiprocessing** (ARM big.LITTLE: fast and efficient cores).

### 6.2 UMA vs NUMA

- **UMA (uniform memory access):** every CPU reaches every memory location in the **same time**. Simple, but the shared bus limits scaling to a few CPUs.
- **NUMA (non-uniform memory access):** memory is split among **nodes**; local memory is fast, remote memory (across an interconnect such as Intel UPI or AMD Infinity Fabric) is slower. Scales further; the OS must keep a thread **near its memory** (NUMA-aware scheduling and allocation).
- **Cache coherence** (e.g. MESI protocol) keeps per-CPU caches consistent; **cc-NUMA** is NUMA with hardware coherence.

### 6.3 Multiprocessor scheduling issues

- **Common ready queue vs per-processor queues.** Per-CPU queues avoid lock contention but need **load balancing**: **push migration** (a periodic kernel task moves work off overloaded CPUs) and **pull migration** (an idle CPU takes work).
- **Processor affinity:** keep a process on the same CPU to reuse its **warm cache**; *soft* (preferred) vs *hard* (enforced, e.g. `sched_setaffinity`).
- Load balancing and affinity pull in opposite directions; NUMA strengthens affinity.
- **Gang scheduling** runs related threads of one program at the same time on different CPUs.

> **বাংলায়:** SMP-তে সব CPU সমান, প্রত্যেকে OS চালায়; AMP-তে একটা master CPU OS চালায় আর বাকিদের কাজ ভাগ করে দেয়। আজকের Windows/Linux সবই SMP।

## 7. Multiprocessor vs multicomputer vs distributed system

Tanenbaum arranges parallel systems on a scale from tightly to loosely coupled:

```text
 (a) Shared-memory          (b) Message-passing           (c) Wide-area distributed
     multiprocessor             multicomputer                  system
  +-+ +-+ +-+ +-+           +---+  +---+  +---+         +-------+         +-------+
  |C| |C| |C| |C|           |C M|--|C M|--|C M|         |C M OS |~~~~~~~~~|C M OS |
  +-+ +-+ +-+ +-+           +---+  +---+  +---+         +-------+ Internet+-------+
   \___ shared M ___/         fast interconnect            complete computers
  one OS, ns access           each node own memory &       own OS each, ms latency
                              OS copy, µs latency
```

| | **Multiprocessor** | **Multicomputer (cluster)** | **Distributed system** |
|---|---|---|---|
| Coupling | Tightly coupled | Loosely coupled, but nodes close together | Very loosely coupled |
| Memory | **Shared** (one address space) | **Private** per node | Private per machine |
| Communication | Load/store to shared memory | **Message passing** over a fast interconnect (InfiniBand) | Messages over LAN/WAN/Internet |
| Latency | Nanoseconds | Microseconds | Milliseconds |
| OS | **One OS** image | Each node runs its own OS copy (often identical) | Each machine runs its own, possibly different OS, plus middleware |
| Geography | One box | One room / rack | Possibly worldwide |
| Examples | Multicore PC, SMP server | Beowulf cluster, supercomputer, Hadoop cluster | The web, DNS, email, blockchain, cloud services |

Tanenbaum's naming: a *multiprocessor* is a **shared-memory** machine; a *multicomputer* is a **distributed-memory** machine of CPU–memory pairs ("COWs": clusters of workstations); a *distributed system* is a collection of **complete computers** that appears to its users as a **single coherent system**.

### 7.1 Distributed systems

**Definition (Tanenbaum):** a distributed system is a collection of independent computers that appears to its users as a single coherent system.

**Why build one:** **resource sharing** (files, printers, data), **computation speed-up** (split a job across sites), **reliability** (a failed site does not stop the whole system), **communication** between users and processes.

**Network OS vs distributed OS:**

| | **Network OS** | **Distributed OS** |
|---|---|---|
| User awareness | Users know about other machines and access them explicitly (ssh, FTP, shared folders) | Users see one system; location is hidden |
| Migration | Manual | Data, computation and process migration done by the OS |
| Examples | Windows Server, Linux with NFS/SMB | Amoeba, Plan 9, LOCUS (research); modern clusters approximate it with middleware |

**Transparency goals:** access, location, migration, replication, concurrency, failure, and performance transparency. **Middleware** (RPC, gRPC, message queues, CORBA, Java RMI) provides a uniform layer over different machines.

**Hard problems:** no **global clock** (Lamport logical clocks), **partial failure**, **consistency** of replicated data, **mutual exclusion and election** algorithms, and the **CAP theorem** (with a network partition you must choose consistency or availability). Architectures: **client–server** and **peer-to-peer** (BitTorrent).

> **বাংলায়:** Multiprocessor-এ সব CPU একই memory ভাগ করে, একটাই OS; multicomputer-এ প্রতিটা node-এর নিজের memory, message পাঠিয়ে যোগাযোগ; distributed system-এ পুরো আলাদা আলাদা computer network দিয়ে যুক্ত, কিন্তু user-এর কাছে একটা system মনে হয়।

## 8. Flynn's taxonomy (brief)

Michael Flynn (1966) classified computers by the number of concurrent **instruction streams** and **data streams**:

| | Single data | Multiple data |
|---|---|---|
| **Single instruction** | **SISD**: classic uniprocessor (von Neumann) | **SIMD**: one instruction on many data items: vector processors, GPUs, SSE/AVX/NEON |
| **Multiple instruction** | **MISD**: several instructions on the same data: rare; fault-tolerant flight computers, sometimes systolic arrays | **MIMD**: independent CPUs on independent data: multicores, SMP, clusters, distributed systems |

MIMD is further split into **shared-memory** MIMD (multiprocessors) and **distributed-memory** MIMD (multicomputers). GPUs are often described as **SIMT** (single instruction, multiple threads), a variant of SIMD.

> **বাংলায়:** Flynn-এর চার শ্রেণি: SISD (সাধারণ একক CPU), SIMD (GPU/vector), MISD (প্রায় নেই), MIMD (multicore ও cluster)।

## 9. How much faster? Amdahl's law

If a fraction $S$ of a program is **serial** and the rest parallelises perfectly over $N$ processors:

$$\text{Speed-up} \le \frac{1}{S + \dfrac{1 - S}{N}}, \qquad \lim_{N \to \infty} \text{Speed-up} = \frac{1}{S}$$

**Worked example.** 25% serial, 8 cores: $\frac{1}{0.25 + 0.75/8} = \frac{1}{0.25 + 0.09375} = \frac{1}{0.34375} =$ **2.909**. Efficiency $= 2.909/8 =$ **36.4%**. With infinitely many cores the limit is $1/0.25 =$ **4**.

| Serial fraction $S$ | Cores $N$ | Speed-up | Efficiency |
|---|---|---|---|
| 0.25 | 8 | **2.909** | 36.4% |
| 0.25 | ∞ | **4.000** | → 0% |
| 0.10 | 4 | **3.077** | 76.9% |
| 0.10 | 16 | **6.400** | 40.0% |
| 0.05 | 64 | **15.422** | 24.1% |

**Self-check:** speed-up can never exceed $1/S$, and never exceeds $N$. *Gustafson's law* gives a more optimistic view when the problem size grows with $N$.

> **বাংলায়:** Program-এর যে অংশ serial, সেটাই সীমা ঠিক করে: ২৫% serial হলে অসীম core দিলেও speed-up ৪-এর বেশি হবে না।

## 10. Exam variants you must be able to answer

| Asked | What to write |
|---|---|
| "Define virtualisation; state its benefits" | Section 1 definition + 4–5 benefits |
| "Types of virtualisation" | By technique (full, para, hardware-assisted, emulation) **and** by resource (server, OS-level, storage, network, desktop, application) |
| "Type 1 vs Type 2 hypervisor, with diagram" | Section 3 table + diagram + examples |
| "Containers vs VMs" | Section 4 table; "VM virtualises hardware, container virtualises OS" |
| "IaaS, PaaS, SaaS with examples" | Responsibility stack + table |
| "SMP vs AMP", "UMA vs NUMA" | Section 6 |
| "Multiprocessor vs multicomputer vs distributed" | Section 7 table and figure |
| "Network OS vs distributed OS" | Section 7.1 |
| "Flynn's taxonomy" | 2×2 table with an example per cell |
| "Speed-up with p% serial on N cores" | Amdahl's formula |

## 11. Common mistakes

- Calling VirtualBox a Type 1 hypervisor, or ESXi a Type 2.
- Saying containers have their own kernel, or that a Linux container runs natively on a Windows kernel (Docker Desktop actually runs a Linux VM).
- Mixing up PaaS and SaaS: if you deploy **your own code**, it is PaaS (or IaaS); if you only **use** an application, it is SaaS.
- Saying paravirtualisation needs no guest changes (it does; that is its definition).
- Treating multicomputer and multiprocessor as synonyms: the difference is **shared vs private memory**.
- Calling every cluster a distributed OS: most run a network OS plus middleware.
- Writing MISD as common; it is the rarest class.
- Using Amdahl's formula with the **parallel** fraction in place of $S$.

## 12. Viva quick answers

- **What is a hypervisor?** Software that creates and runs VMs and multiplexes the real hardware among them.
- **Type 1 vs Type 2?** Bare-metal on hardware (ESXi, Hyper-V, Xen, KVM) vs hosted on an OS (VirtualBox, VMware Workstation).
- **Paravirtualisation?** The guest OS is modified to make hypercalls instead of executing sensitive instructions.
- **What do VT-x/AMD-V add?** A guest execution mode in which sensitive instructions cause VM exits, plus nested page tables.
- **Container vs VM?** A container shares the host kernel and isolates processes with namespaces and cgroups; a VM has its own kernel on virtual hardware.
- **Which cloud model is Gmail? Heroku? EC2?** SaaS, PaaS, IaaS.
- **Five NIST characteristics?** On-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
- **SMP vs AMP?** All CPUs are peers running the OS vs one master runs the OS.
- **NUMA?** Memory access time depends on which node holds the memory.
- **Multiprocessor vs multicomputer?** Shared memory vs private memory with message passing.
- **Distributed system?** Independent computers that appear to users as one coherent system.
- **Flynn class of a GPU? Of a multicore PC?** SIMD (SIMT); MIMD.

## Summary

- **Virtualisation** = hypervisor multiplexes hardware into isolated VMs; Popek–Goldberg: sensitive ⊆ privileged instructions.
- Techniques: **full (trap-and-emulate, binary translation), para (hypercalls), hardware-assisted (VT-x/AMD-V, EPT)**, emulation; resources: server, OS-level, storage, network, desktop, application.
- **Type 1** bare-metal (ESXi, Hyper-V, Xen, KVM) vs **Type 2** hosted (VirtualBox, Workstation).
- **Containers** share one kernel (namespaces + cgroups): light, fast, weaker isolation; **VMs**: own kernel, strong isolation.
- Cloud: **IaaS / PaaS / SaaS**; public, private, community, hybrid; five NIST characteristics.
- **SMP** (peers) vs **AMP** (master–slave); UMA vs NUMA; affinity vs load balancing.
- **Multiprocessor** (shared memory, one OS) vs **multicomputer** (private memory, messages) vs **distributed system** (independent computers, single-system image).
- **Flynn:** SISD, SIMD, MISD, MIMD. **Amdahl:** 25% serial on 8 cores → **2.909×**, limit **4×**.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapters "Virtual Machines", "Networks and Distributed Systems" and the multiprocessor-scheduling sections of "CPU Scheduling"; Tanenbaum & Bos, *Modern Operating Systems*, "Virtualization and the Cloud" and "Multiple Processor Systems"; NIST SP 800-145, *The NIST Definition of Cloud Computing*.
