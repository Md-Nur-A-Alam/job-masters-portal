# Socket Communication & Virtual Machine

> **In one line:** A **socket** is an endpoint for communication, named by an **IP address + port number**, and a pair of sockets lets two processes (on one machine or across a network) exchange bytes; a **virtual machine** is an illusion created by a **hypervisor (VMM)** that makes one physical computer look like several separate computers, each running its own operating system.
>
> **বাংলায়:** Socket হলো যোগাযোগের "দরজা": IP address আর port number মিলে একটা socket চেনা যায়, আর দুইটা socket জোড়া লাগলে দুই process (একই বা ভিন্ন কম্পিউটারে) কথা বলতে পারে। Virtual machine হলো hypervisor-এর তৈরি এমন এক মায়া, যেখানে একটা আসল কম্পিউটারকে অনেকগুলো আলাদা কম্পিউটারের মতো দেখায়, প্রত্যেকটায় নিজস্ব OS চলে।

**Learning objectives.** After this lecture you can:

1. Define a socket, explain how it is identified, and describe stream vs datagram sockets.
2. Draw the client–server **socket system-call sequence** and write (and explain the output of) a small C client and server.
3. Explain **RPC** briefly: stubs, marshalling, binding and call semantics.
4. Define **virtual machine**, **host**, **guest** and **VMM/hypervisor**, and list the benefits of virtualisation.
5. Distinguish **type 0, type 1 and type 2 hypervisors**, paravirtualisation, emulation, programming-environment VMs (JVM) and containers.
6. Explain how a VMM runs a guest kernel: trap-and-emulate, binary translation and hardware assistance.

**Where it sits.** Sockets complete the picture of **interprocess communication** that started with *shared memory and message passing* and *pipes*; Silberschatz treats sockets, RPC and pipes together as "communication in client–server systems". Virtual machines appear first in *OS structures* (as a way of structuring an OS) and then in their own chapter. Both topics also link to the *Kernel* topic (sockets are kernel objects reached by system calls; a hypervisor is a "kernel of kernels").

## 1. What is a socket?

> **Key idea:** A **socket** is defined as an **endpoint for communication**. A pair of processes communicating over a network employs a **pair of sockets**, one for each process. A socket is identified by an **IP address concatenated with a port number**.

- The **IP address** identifies the host (e.g. `161.25.19.8`; `127.0.0.1` is the *loopback* address meaning "this machine").
- The **port number** (16 bits, 0–65535) identifies the process/service on that host.
- **Well-known ports:** servers implementing standard services listen on fixed ports: FTP 21, SSH 22, Telnet 23, SMTP 25, DNS 53, HTTP 80, HTTPS 443. All ports **below 1024** are considered well known and usually need administrator privilege to bind.
- **Ephemeral ports:** when a client initiates a connection, its OS assigns it an arbitrary port number **greater than 1024**.

The textbook figure: a client on host X (`146.86.5.20`) talks to a web server (`161.25.19.8`).

```text
        host X (146.86.5.20)                    web server (161.25.19.8)
     +-----------------------+                +-----------------------+
     |  browser process      |                |  httpd process        |
     |  socket               |   TCP stream   |  socket               |
     |  146.86.5.20 : 1625   |<==============>|  161.25.19.8 : 80     |
     +-----------------------+                +-----------------------+
```

A connection is uniquely identified by the **pair** of sockets (strictly, the 5-tuple: protocol, source IP, source port, destination IP, destination port). If another process on host X also connects to the same server, it gets a **different** client port (e.g. 1626), so every connection is distinct even though all go to port 80.

> **বাংলায়:** Socket = IP address + port। Server নির্দিষ্ট well-known port-এ (যেমন HTTP 80) অপেক্ষা করে, আর client-কে OS 1024-এর বেশি একটা যেকোনো port দেয়। দুই পাশের socket-এর জোড়াই একটা connection-কে আলাদা করে চেনায়।

## 2. Kinds of sockets

| Type | Protocol | Properties | Typical use |
|---|---|---|---|
| **Stream socket** (`SOCK_STREAM`) | TCP | **Connection-oriented**, reliable, ordered byte stream, flow control | Web, SSH, file transfer, databases |
| **Datagram socket** (`SOCK_DGRAM`) | UDP | **Connectionless**, unreliable, message boundaries kept, no ordering guarantee | DNS, VoIP, video streaming, games |
| **Raw socket** (`SOCK_RAW`) | IP directly | Builds headers itself; privileged | `ping`, network tools |
| **Multicast socket** | UDP to a group address | One sender, many receivers | Streaming to groups |

Sockets also belong to an **address family (domain)**: `AF_INET` (IPv4), `AF_INET6` (IPv6), and `AF_UNIX`/`AF_LOCAL` (UNIX-domain sockets: communication between processes on the **same** machine through a file-system path, faster because no network stack is involved).

Java offers three socket classes, matching the textbook: `Socket` (connection-oriented, TCP), `DatagramSocket` (connectionless, UDP) and `MulticastSocket` (a subclass of `DatagramSocket` that sends to multiple recipients).

> **বাংলায়:** Stream socket (TCP) আগে connection তৈরি করে, তারপর নির্ভরযোগ্যভাবে ক্রমানুসারে data পাঠায়। Datagram socket (UDP) connection ছাড়াই আলাদা আলাদা message পাঠায়; দ্রুত, কিন্তু হারিয়ে যেতে পারে।

## 3. The socket system-call sequence (TCP)

```text
          SERVER                                  CLIENT
    socket()      create endpoint
       |
    bind()        attach IP + port (e.g. 5000)
       |
    listen()      mark as passive, set backlog queue
       |
    accept()      BLOCK until a client connects        socket()
       |                                                  |
       |  <------- connection establishment ---------- connect()   (TCP 3-way handshake)
       |   returns a NEW socket for this client           |
    read()/recv() <------------- request -------------- write()/send()
       |                                                  |
    write()/send() ------------- reply ---------------> read()/recv()
       |                                                  |
    close()                                            close()
```

Points examiners ask about:

1. **`socket()`** creates the endpoint and returns a descriptor (a small integer, like a file descriptor). In UNIX, a socket is just another file descriptor, so `read()` and `write()` work on it.
2. **`bind()`** assigns the local address and port. Clients normally skip it; the OS picks an ephemeral port during `connect()`.
3. **`listen()`** turns the socket into a *listening* (passive) socket and sets the length of the queue of pending connections (backlog).
4. **`accept()`** blocks until a client arrives and returns a **new connected socket**; the listening socket stays open for more clients. A concurrent server would `fork()` a child or start a **thread** per accepted connection.
5. **`connect()`** (client) starts the TCP three-way handshake to the server's IP and port.
6. For **UDP** there is no `listen/accept/connect` phase: the server does `socket → bind → recvfrom/sendto`, and the client does `socket → sendto/recvfrom`.

Every one of these is a **system call** of the *communications* category (see *API & system call*).

> **বাংলায়:** Server-এর ক্রম: socket → bind → listen → accept → read/write → close। Client-এর ক্রম: socket → connect → write/read → close। accept() নতুন একটা socket ফেরত দেয়, পুরোনো listening socket অন্য client-এর জন্য খোলা থাকে।

## 4. A minimal C server and client

**Server** (listens on port 5000, receives one message, replies):

```c
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>
int main(void) {
    int lfd = socket(AF_INET, SOCK_STREAM, 0);          /* 1. socket  */
    int yes = 1; setsockopt(lfd, SOL_SOCKET, SO_REUSEADDR, &yes, sizeof yes);
    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = htonl(INADDR_ANY);          /* any local IP   */
    addr.sin_port = htons(5000);                        /* network order  */
    bind(lfd, (struct sockaddr *)&addr, sizeof addr);  /* 2. bind    */
    listen(lfd, 5);                                     /* 3. listen  */
    int cfd = accept(lfd, NULL, NULL);                  /* 4. accept (blocks) */
    char buf[100] = {0};
    read(cfd, buf, sizeof buf - 1);                     /* 5. receive */
    printf("server got: %s\n", buf);
    write(cfd, "Hello from server", 17);                /* 6. reply   */
    close(cfd); close(lfd);                             /* 7. close   */
    return 0;
}
```

**Client:**

```c
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>
int main(void) {
    int fd = socket(AF_INET, SOCK_STREAM, 0);           /* 1. socket  */
    struct sockaddr_in srv = {0};
    srv.sin_family = AF_INET;
    srv.sin_port = htons(5000);
    inet_pton(AF_INET, "127.0.0.1", &srv.sin_addr);     /* loopback   */
    if (connect(fd, (struct sockaddr *)&srv, sizeof srv) < 0) {  /* 2. connect */
        perror("connect"); return 1;
    }
    write(fd, "Hello from client", 17);                 /* 3. send    */
    char buf[100] = {0};
    read(fd, buf, sizeof buf - 1);                      /* 4. receive */
    printf("client got: %s\n", buf);
    close(fd);                                          /* 5. close   */
    return 0;
}
```

**Output** (server started first, then client; verified on Linux):

```text
server terminal:  server got: Hello from client
client terminal:  client got: Hello from server
```

Explaining the details an examiner may ask:

- `htons()` / `htonl()` convert the port and address to **network byte order** (big-endian). Forgetting them makes the server listen on the wrong port on little-endian x86.
- `INADDR_ANY` lets the server accept connections on any of the machine's IP addresses.
- If the client runs **before** the server, `connect()` fails and prints `connect: Connection refused`.
- `SO_REUSEADDR` lets the server restart immediately on the same port instead of waiting for old connections in the TCP `TIME_WAIT` state.
- This server handles one client and exits. A real server loops on `accept()` and hands each connection to a child process or a thread (link to *Threads & multithreading*).

**Why sockets are considered "low-level".** Sockets carry only an **unstructured stream of bytes**; it is the application's job to impose structure on the data (message boundaries, data formats, byte order). That is the motivation for higher-level mechanisms such as RPC.

> **বাংলায়:** কোডে প্রতিটা ধাপ একটা system call। htons() দিয়ে port-কে network byte order-এ নিতে হয়। Socket শুধু byte-এর স্রোত পাঠায়, data-র গঠন ঠিক করা প্রোগ্রামের দায়িত্ব, তাই একে low-level বলা হয়।

## 5. Remote procedure call (RPC), briefly

**RPC** abstracts the procedure-call mechanism for use between systems connected by a network: a client calls a procedure on a remote host **as if it were a local call**.

```text
   client process                                   server process
   call add(2,3)                                    add(a,b) { return a+b; }
        |                                                 ^
   client STUB: marshal (2,3) into a message         server STUB: unmarshal,
        |        (e.g. XDR format)                        |   call add, marshal result
        v                                                 |
   kernel sends message  ---------- network ---------> kernel delivers to port
   kernel delivers reply <---------- network ---------- kernel sends reply
        |
   client stub unmarshals 5, returns it to the caller
```

Key terms:

- **Stub:** client-side proxy that hides the network. It locates the server port and **marshals** the parameters (packs them into a message). The server-side stub unpacks them and calls the real procedure.
- **Marshalling and XDR:** machines differ in data representation (big-endian vs little-endian). RPC converts data to a machine-independent **external data representation (XDR)** before sending.
- **Semantics:** a message may be lost or duplicated. The OS aims for **exactly-once** semantics: **at most once** is achieved by attaching a timestamp/sequence number so the server ignores duplicates; adding **acknowledgements** and retransmission makes it exactly once.
- **Binding** (how the client finds the server's port): either a **fixed port** number decided at compile time, or a **rendezvous (matchmaker) daemon** on a well-known RPC port that returns the port of the requested procedure at run time.

Examples: Sun ONC RPC, gRPC, Java **RMI** (remote method invocation), Android's binder framework for IPC between processes on the same device.

| | Sockets | RPC | Pipes |
|---|---|---|---|
| Abstraction level | Low: byte stream | High: procedure call | Low: byte stream |
| Data structure | Application defines | Stubs marshal typed parameters | None |
| Across network | Yes | Yes | Ordinary pipe: no; named pipe: same host (Windows: also network) |
| Example | Web browser ↔ server | NFS, gRPC | `ls | wc` |

> **বাংলায়:** RPC-তে client মনে করে সে local function ডাকছে; আসলে stub parameter-গুলোকে message-এ গুছিয়ে (marshalling, XDR) network দিয়ে server-এ পাঠায়, আর ফলাফল ফেরত আনে। Message হারানো বা দুবার যাওয়া ঠেকাতে "exactly once" semantics লাগে।

## 6. What is a virtual machine?

> **Key idea:** The fundamental idea behind a **virtual machine** is to **abstract the hardware** of a single computer (CPU, memory, disk drives, network cards) into **several different execution environments**, creating the illusion that each environment is running on its own private computer.

Vocabulary (draw these three labels on every figure):

- **Host:** the underlying physical hardware system.
- **Virtual machine manager (VMM)** or **hypervisor:** creates and runs virtual machines by providing an interface that is **identical** to the host (except in the case of paravirtualisation).
- **Guest:** an operating system (with its applications) running inside a VM; each guest is given a **virtual copy** of the host.

```text
   (a) non-virtual machine           (b) virtual machines
 +---------------------------+   +---------+ +---------+ +---------+
 |        processes          |   |processes| |processes| |processes|
 +---------------------------+   +---------+ +---------+ +---------+
 |   programming interface   |   | kernel  | | kernel  | | kernel  |
 +---------------------------+   |(guest 1)| |(guest 2)| |(guest 3)|
 |          kernel           |   +---------+ +---------+ +---------+
 +---------------------------+   |  VM1    | |  VM2    | |  VM3    |
 |         hardware          |   +---------------------------------+
 +---------------------------+   |  virtual machine manager (VMM)  |
                                 +---------------------------------+
                                 |            hardware             |
                                 +---------------------------------+
```

**History.** IBM's **VM/370** (1972) gave each user a virtual System/370 on which they ran the single-user CMS operating system; the idea of minidisks (virtual disks carved out of physical disks) began there. VMware's x86 products (late 1990s) made virtualisation mainstream on PCs; today cloud computing (AWS, Azure, Google Cloud) is built on it.

**Benefits of virtual machines** (a standard 5-mark list):

1. **Isolation / protection:** each VM is isolated from the others; a virus or crash in one guest does not affect the others or the host.
2. **Running several OSs on one machine:** e.g. Windows and Linux side by side; legacy OSs for old software.
3. **Server consolidation:** many lightly used servers become VMs on one physical server, saving hardware, power and space.
4. **OS research and development:** test a new kernel in a VM; a crash does not bring down the machine; system development time is not lost.
5. **Snapshots and cloning:** save a VM's state, roll back, copy it to create identical test systems.
6. **Live migration:** move a running guest to another physical server without stopping it (load balancing, hardware maintenance).
7. **Cloud computing and templates:** rapid provisioning of standard VM images.

The main **drawbacks** are performance overhead (especially for I/O), the need for hardware support for efficiency, and a single point of failure: if the host fails, all its guests fail.

> **বাংলায়:** Host হলো আসল hardware, hypervisor বা VMM হলো সেই software যা VM বানায় ও চালায়, আর guest হলো VM-এর ভেতরে চলা OS। সুবিধা: isolation, একই মেশিনে অনেক OS, server consolidation, snapshot, live migration, cloud।

## 7. Types of hypervisors

```text
     TYPE 1 (bare-metal / native)              TYPE 2 (hosted)
 +--------+ +--------+ +--------+       +--------+ +--------+
 | guest  | | guest  | | guest  |       | guest  | | guest  |  +-----------+
 |  OS    | |  OS    | |  OS    |       |  OS    | |  OS    |  | other host|
 +--------+ +--------+ +--------+       +--------+ +--------+  |   apps    |
 |      hypervisor (VMM)        |       |  VMM (application)  |  |           |
 +------------------------------+       +---------------------+--+-----------+
 |          hardware            |       |            host operating system   |
 +------------------------------+       +------------------------------------+
                                        |                hardware            |
                                        +------------------------------------+
```

| | **Type 0** | **Type 1** (bare metal) | **Type 2** (hosted) |
|---|---|---|---|
| Runs on | Firmware/hardware feature | Directly on the hardware; it *is* a special-purpose OS | As an application on a conventional host OS |
| Examples | IBM LPARs, Oracle LDOMs | **VMware ESXi**, **Xen**, **Citrix XenServer**, **Microsoft Hyper-V**; general-purpose OSs with VMM built in: Linux **KVM**, Windows Server with Hyper-V | **Oracle VirtualBox**, **VMware Workstation/Fusion**, **Parallels Desktop** |
| Performance | Highest, but limited features and number of guests | High: direct control of hardware | Lower: every guest I/O passes through the host OS |
| Typical place | Mainframes, large servers | Data centres, cloud | Desktops, laptops, students, developers |
| Installation | Built into the machine | Needs a dedicated machine | Installed like any app; no change to the host OS |

> **Key idea:** **Type 1** sits **directly on the hardware** (bare metal); **type 2** sits **on top of a host OS** as an ordinary process. That single sentence plus one example each is the core exam answer.

Other forms of virtualisation that examiners mix in:

- **Paravirtualisation:** the guest OS is **modified** to know it is virtualised and calls the hypervisor directly (*hypercalls*) instead of using privileged instructions; more efficient. Classic example: **Xen**.
- **Emulation:** a program translates every instruction of a *different* CPU architecture (e.g. running ARM code on x86, QEMU in emulation mode, Apple Rosetta). Much slower than virtualisation, where guest and host share the same instruction set.
- **Programming-environment virtualisation:** the "machine" is defined by a language runtime, not hardware: the **Java Virtual Machine** and the **.NET CLR**. The JVM has a class loader, a bytecode verifier and an interpreter/**JIT compiler**; Java bytecode runs on any OS that has a JVM.
- **Application containment / containers:** Docker, Linux namespaces and cgroups, Solaris zones. Containers share the **host kernel** and isolate only processes, file systems and network, so they start in milliseconds and use less memory; but every container must use the host's OS kernel.

| | Virtual machine | Container |
|---|---|---|
| Virtualises | Hardware | OS (user space) |
| Guest kernel | Own kernel per VM | **Shared host kernel** |
| Size / start time | GBs, seconds to minutes | MBs, milliseconds |
| Isolation | Strong | Weaker (shared kernel) |
| Example | VirtualBox, ESXi VM | Docker, Kubernetes pod |

> **বাংলায়:** Type 1 hypervisor সরাসরি hardware-এর ওপর চলে (ESXi, Xen, Hyper-V); type 2 সাধারণ OS-এর ওপর একটা application হিসেবে চলে (VirtualBox, VMware Workstation)। Container আলাদা kernel চালায় না, host-এর kernel ভাগ করে নেয়, তাই হালকা ও দ্রুত।

## 8. How a VMM runs a guest kernel

The guest kernel believes it runs in kernel mode, but for safety it actually runs in **user mode** on the real CPU. The VMM must make privileged operations work anyway. The guest has a **virtual user mode** and a **virtual kernel mode**, both running in physical user mode.

1. **Trap-and-emulate.** When the guest kernel executes a privileged instruction, the CPU (in real user mode) **traps** to the VMM. The VMM **emulates** the effect of that instruction on the guest's virtual state and returns. Non-privileged instructions run natively at full speed.
2. **Binary translation.** Old x86 CPUs had some *special* instructions that behave differently in user and kernel mode **without trapping** (e.g. `popf`), so trap-and-emulate fails. VMware's solution: when the guest is in virtual kernel mode, the VMM examines each basic block of code and **translates** the special instructions into safe equivalent code; the translated blocks are cached.
3. **Hardware assistance.** Intel **VT-x** and AMD **AMD-V** (from about 2005–2006) add a new CPU mode for guests (*VMX root/non-root*) so guest kernels can run in a real (but supervised) kernel mode, and sensitive operations exit to the VMM automatically. **Nested page tables** (Intel EPT, AMD RVI) let hardware translate guest-virtual → guest-physical → host-physical addresses, removing the cost of shadow page tables.

**Resource management inside the VMM:** each guest gets virtual CPUs (**VCPU**, the saved register state of a virtual CPU), memory that may be **overcommitted** using techniques like *ballooning* (a driver in the guest "inflates" to make the guest give memory back) and *page sharing* (identical pages from different guests are stored once), and virtual I/O devices (emulated or paravirtualised drivers, or direct device assignment).

> **বাংলায়:** Guest kernel আসলে real user mode-এ চলে। সে privileged instruction চালালে trap হয়ে VMM-এ যায়, VMM সেটার প্রভাব নকল করে দেয় (trap-and-emulate)। যেসব instruction trap করে না, সেগুলো binary translation দিয়ে বদলানো হয়; আধুনিক CPU-তে VT-x/AMD-V সরাসরি hardware সাহায্য দেয়।

## 9. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "What is a socket? How is it identified?" | Endpoint for communication; IP + port; pair of sockets per connection; textbook figure with 146.86.5.20:1625 ↔ 161.25.19.8:80 |
| "Describe socket communication between client and server." | System-call sequence figure + short explanation of each call |
| "Write a simple client/server program using sockets." | The C sketch (or Java with `ServerSocket`/`Socket`) with comments |
| "Stream vs datagram sockets." | Table in Section 2 |
| "Why are sockets low-level? What is RPC?" | Unstructured byte stream; RPC with stubs, marshalling/XDR, binding, semantics |
| "What is a virtual machine? Draw the figure. State its benefits." | Definition + host/VMM/guest figure + benefits list |
| "Differentiate type 1 and type 2 hypervisors." | Table and figure in Section 7, examples |
| "VM vs container" or "What is the JVM?" | Section 7 |
| "How does a VMM handle privileged instructions?" | Trap-and-emulate, binary translation, VT-x/AMD-V |

## 10. Common mistakes

- Defining a socket as "a port". A socket is **IP address + port** (plus protocol); a port alone does not identify an endpoint across hosts.
- Saying the client must call `bind()` before `connect()`. It may, but normally the OS assigns an ephemeral port.
- Forgetting that `accept()` returns a **new** socket.
- Calling UDP "connection-oriented" or saying datagram sockets guarantee delivery.
- Mixing up type 1 and type 2: **VirtualBox is type 2**, **ESXi/Xen/Hyper-V are type 1**.
- Claiming containers run their own kernel, or that the JVM virtualises hardware.
- Confusing **emulation** (different instruction set, slow) with **virtualisation** (same instruction set, mostly native speed).

## 11. Viva quick answers

- **What is a socket?** An endpoint for communication, identified by an IP address and a port number.
- **Well-known ports?** Ports below 1024, used by standard services: HTTP 80, HTTPS 443, FTP 21, SSH 22, Telnet 23.
- **What does `accept()` return?** A new socket descriptor connected to that client; the listening socket remains for others.
- **TCP vs UDP socket?** TCP: connection-oriented, reliable, ordered stream. UDP: connectionless, unreliable datagrams with message boundaries.
- **What is `127.0.0.1`?** The loopback address: the local machine itself.
- **What is a stub in RPC?** A client- or server-side proxy that marshals/unmarshals parameters and hides the network.
- **What is XDR?** External data representation: a machine-independent format so big- and little-endian machines can exchange data.
- **What is a hypervisor?** Software (or firmware) that creates and runs virtual machines; also called a virtual machine manager.
- **Type 1 vs type 2?** Type 1 runs on bare hardware (ESXi, Xen, Hyper-V); type 2 runs as an application on a host OS (VirtualBox, VMware Workstation).
- **Is the JVM a virtual machine?** Yes, a programming-environment (process) virtual machine that runs bytecode, not a system VM.
- **What is paravirtualisation?** The guest OS is modified to cooperate with the hypervisor through hypercalls (Xen).
- **Container vs VM?** Containers share the host kernel; VMs each run a full guest OS.

## Summary

- **Socket** = endpoint for communication = **IP + port**; a connection = a pair of sockets; servers use well-known ports (< 1024), clients get ephemeral ports (> 1024).
- **TCP stream** sockets are connection-oriented and reliable; **UDP datagram** sockets are connectionless.
- Server: `socket → bind → listen → accept → read/write → close`; client: `socket → connect → write/read → close`; `accept()` returns a new socket.
- Sockets are **low-level** (unstructured bytes); **RPC** adds stubs, marshalling (XDR), binding and exactly-once semantics.
- **VM** = hardware abstracted into several execution environments; **host**, **VMM/hypervisor**, **guest**.
- **Type 0** firmware (LPARs), **type 1** bare metal (ESXi, Xen, Hyper-V, KVM), **type 2** hosted (VirtualBox, VMware Workstation); also paravirtualisation, emulation, JVM, containers.
- Guests run via **trap-and-emulate**, **binary translation** or **hardware assistance** (VT-x, AMD-V, EPT).

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, "Processes" (communication in client–server systems: sockets, RPC, pipes) and "Virtual Machines"; Tanenbaum & Bos, *Modern Operating Systems*, "Virtualization and the Cloud"; Stallings, *Operating Systems*, "Virtual Machines".
