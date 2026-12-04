# Virtualisation, Cloud & Multiprocessor Systems

**One machine as many, many machines as one**

Operating Systems · Advanced Systems

Note: Open with: "When you launch an EC2 instance, whose computer is it, and how many other people are on the same physical server?" Then: "And how does your 8-core laptop decide which core runs Chrome?" Plan: 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Virtualisation and the hypervisor
2. Types of virtualisation
3. Type 1 vs Type 2 hypervisors
4. Containers vs VMs
5. Cloud: IaaS, PaaS, SaaS
6. SMP/AMP, multiprocessor vs multicomputer vs distributed, Flynn, Amdahl

Note: This topic is mostly theory: definitions, diagrams and comparison tables. Tell students to learn the tables; they are asked as 5–10-mark "differentiate" questions.

---

## Virtualisation

```text
 [App][App][App]
 [Guest OS][Guest OS][Guest OS]
 [   Hypervisor (VMM)        ]
 [   Hardware                ]
```

- Isolation, consolidation, snapshots, live migration
- 20 servers at 10% load → **3 hosts** at 70% target
- Popek–Goldberg: sensitive ⊆ privileged instructions

Note: Mention IBM VM/370 (1972). Ask: "Why could the original x86 not be virtualised by trap-and-emulate?" Some sensitive instructions (POPF) did not trap.

---

## Types by technique

| Technique | Guest changed? | Example |
|---|---|---|
| Full (trap-and-emulate) | No | VM/370 |
| Binary translation | No | early VMware |
| Paravirtualisation | **Yes** (hypercalls) | Xen, virtio |
| Hardware-assisted | No | KVM, Hyper-V |
| Emulation (other ISA) | No | QEMU |

Note: Separate virtualisation (same ISA, native speed) from emulation (different ISA, slow).

---

## Types by resource

- **Server/hardware:** ESXi, KVM
- **OS-level:** Docker, LXC, jails
- **Storage:** SAN, LVM, RAID
- **Network:** virtual switches, VLAN, SDN
- **Desktop:** VDI
- **Application:** JVM, .NET CLR

Note: Ask: "Is virtual memory a kind of virtualisation?" Yes: it virtualises RAM. Good link to the earlier lecture.

---

## Type 1 vs Type 2

| | Type 1 (bare-metal) | Type 2 (hosted) |
|---|---|---|
| Runs on | hardware | host OS |
| Speed | higher | lower |
| Use | data centre, cloud | desktop, labs |
| Examples | ESXi, Hyper-V, Xen, KVM | VirtualBox, VMware Workstation |

Note: Draw both stacks side by side. KVM is a kernel module that turns Linux itself into a Type 1 hypervisor.

---

## Inside the hypervisor

- **CPU:** vCPUs scheduled on cores; overcommit
- **Memory:** shadow page tables or **EPT/NPT**; ballooning; page sharing
- **I/O:** emulated, paravirtual (virtio), pass-through (SR-IOV)
- **Live migration:** pre-copy, then brief stop-and-copy

64 GB host − 4 GB hypervisor → **15** VMs of 4 GB

Note: Two-level translation: guest virtual → guest physical → host physical. Hardware EPT avoids keeping shadow tables in sync.

---

## Containers vs VMs

| | VM | Container |
|---|---|---|
| Virtualises | hardware | OS |
| Kernel | own | **shared** |
| Size / start | GB / minutes | MB / ms–s |
| Isolation | strong | weaker |

Linux containers = **namespaces** (what you see) + **cgroups** (what you use)

Note: The key sentence: a VM virtualises hardware, a container virtualises the OS. Mention Firecracker microVMs as the middle ground.

---

## Cloud computing (NIST)

- On-demand self-service
- Broad network access
- Resource pooling (multi-tenant)
- Rapid elasticity
- Measured service (pay-as-you-go)

Deployment: **public · private · community · hybrid**

Note: Ask the class to name a public cloud used in Bangladesh and a reason a bank might want a private cloud (data sovereignty, regulation).

---

## IaaS · PaaS · SaaS

| Model | You manage | Example |
|---|---|---|
| IaaS | OS, runtime, apps, data | AWS EC2, Azure VMs |
| PaaS | apps, data | Heroku, App Engine |
| SaaS | data, settings | Gmail, Microsoft 365 |

Land · furnished flat · hotel

Note: Quick quiz: Zoom? SaaS. AWS Lambda? FaaS/serverless, closest to PaaS. A VPS? IaaS.

---

## SMP vs AMP

| | SMP | AMP |
|---|---|---|
| CPUs | peers, all run OS | master runs OS |
| Scheduling | each self-schedules | master assigns |
| Weak point | needs kernel locks | master bottleneck |
| Examples | Windows, Linux | embedded SoCs |

Also: multicore, hyper-threading, big.LITTLE

Note: Mention affinity (warm caches) vs load balancing (push/pull migration) as the core SMP scheduling tension.

---

## UMA vs NUMA

- **UMA:** same access time to all memory; bus limits scale
- **NUMA:** local memory fast, remote slower; scales further
- OS keeps threads **near their memory**
- Cache coherence (MESI) keeps caches consistent

Note: Draw two sockets, each with its own memory, joined by an interconnect. Ask: "Where should the OS allocate memory for a thread on socket 0?"

---

## Multiprocessor vs multicomputer vs distributed

| | Multiprocessor | Multicomputer | Distributed |
|---|---|---|---|
| Memory | shared | private | private |
| Talk via | load/store | messages, fast net | messages, LAN/WAN |
| Latency | ns | µs | ms |
| OS | one | copy per node | own OS each |

Note: Tanenbaum's three-panel figure. Distributed system = independent computers appearing as one coherent system.

---

## Distributed systems

- Why: resource sharing, speed-up, reliability, communication
- **Network OS:** users see machines (ssh, NFS)
- **Distributed OS:** one system image, transparent migration
- Hard parts: no global clock, partial failure, consistency, CAP

Note: List transparency types: access, location, migration, replication, concurrency, failure.

---

## Flynn's taxonomy & Amdahl

| | Single data | Multiple data |
|---|---|---|
| Single instr. | SISD (uniprocessor) | SIMD (GPU, AVX) |
| Multiple instr. | MISD (rare) | MIMD (multicore, cluster) |

Speed-up $= 1 / (S + (1-S)/N)$: 25% serial, 8 cores → **2.909**; limit **4**

Note: Ask: "Would 1,000 cores help a program that is 25% serial?" Barely: the limit is 4×.

---

## Exam patterns

- Define virtualisation; list types and benefits
- Type 1 vs Type 2 with diagram
- Containers vs VMs
- IaaS / PaaS / SaaS with examples
- SMP vs AMP; UMA vs NUMA
- Multiprocessor vs multicomputer vs distributed; Flynn

Note: Advise drawing a diagram in every answer; examiners reward layered stack diagrams.

---

## Summary

- Hypervisor multiplexes hardware; full, para, hardware-assisted
- Type 1 on hardware; Type 2 on a host OS
- Containers share the kernel; VMs have their own
- IaaS → PaaS → SaaS: provider manages more
- SMP peers; AMP master–slave; shared vs private memory

**Exercise:** classify each: VirtualBox, Docker, Google Docs, Heroku, ESXi, a GPU, a Beowulf cluster.

Note: Answers: VirtualBox = Type 2 hypervisor; Docker = OS-level virtualisation (containers); Google Docs = SaaS; Heroku = PaaS; ESXi = Type 1 hypervisor; GPU = SIMD (SIMT); Beowulf cluster = multicomputer (distributed-memory MIMD).
