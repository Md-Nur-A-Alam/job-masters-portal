# Socket Communication & Virtual Machine

**Talking across machines, and many machines in one**

Operating Systems · Process Communication & Virtualisation

Note: Open with two questions. "When you open a website, how does your browser find the right program on a server far away?" and "How can a laptop run Windows and Linux at the same time?" Today answers both. About 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Socket: definition, IP + port
2. Stream vs datagram sockets
3. Client–server system-call sequence + C code
4. RPC in five minutes
5. Virtual machine: host, VMM, guest
6. Type 1 vs type 2 hypervisors; containers

Note: The first half is IPC across a network; the second half is virtualisation. Both are short-answer favourites.

---

## What is a socket?

- **Endpoint for communication**
- Identified by **IP address + port**
- One connection = **pair** of sockets
- Server: **well-known port** (< 1024): HTTP 80, SSH 22, FTP 21
- Client: OS gives an **ephemeral** port (> 1024)

```text
146.86.5.20 : 1625  <=====>  161.25.19.8 : 80
   (client)                   (web server)
```

Note: Ask: "If two browser tabs talk to the same server on port 80, how does the server tell them apart?" Different client ports (1625, 1626).

---

## Kinds of sockets

| Type | Protocol | Key property |
|---|---|---|
| Stream | TCP | connection-oriented, reliable, ordered |
| Datagram | UDP | connectionless, may lose/reorder |
| Raw | IP | builds own headers (ping) |
| Multicast | UDP group | one-to-many |

Domains: AF_INET · AF_INET6 · AF_UNIX (same host)

Note: Java names: Socket, DatagramSocket, MulticastSocket. Ask which one a video call should use: usually UDP, because a late frame is useless anyway.

---

## System-call sequence (TCP)

```text
 SERVER                       CLIENT
 socket()
 bind()    port 5000
 listen()
 accept()  blocks ...         socket()
           <----------------- connect()
 read()    <----------------- write()
 write()   -----------------> read()
 close()                      close()
```

Note: Draw it as two columns. Stress: accept() returns a NEW socket; the listening socket stays open. Ask: why does the client usually not call bind()? The OS picks an ephemeral port.

---

## Server in C (core lines)

```c
lfd = socket(AF_INET, SOCK_STREAM, 0);
addr.sin_port = htons(5000);
addr.sin_addr.s_addr = htonl(INADDR_ANY);
bind(lfd, (struct sockaddr*)&addr, sizeof addr);
listen(lfd, 5);
cfd = accept(lfd, NULL, NULL);
read(cfd, buf, 99);  printf("server got: %s\n", buf);
write(cfd, "Hello from server", 17);
```

Note: Explain htons: network byte order is big-endian. INADDR_ANY: accept on every local IP. Backlog 5 is the pending-connection queue.

---

## Client in C and the output

```c
fd = socket(AF_INET, SOCK_STREAM, 0);
srv.sin_port = htons(5000);
inet_pton(AF_INET, "127.0.0.1", &srv.sin_addr);
connect(fd, (struct sockaddr*)&srv, sizeof srv);
write(fd, "Hello from client", 17);
read(fd, buf, 99);  printf("client got: %s\n", buf);
```

```text
server got: Hello from client
client got: Hello from server
```

Note: Ask: what if the client runs first? connect fails: "Connection refused". Verified on Linux. Mention real servers loop on accept and use a thread or fork per client.

---

## Why RPC?

- Sockets send an **unstructured byte stream**
- **RPC:** call a remote procedure like a local one
- **Stub** marshals parameters → message
- **XDR:** machine-independent data format (endianness)
- Semantics: at most once (timestamps) → **exactly once** (+ ACKs)
- Binding: fixed port or **matchmaker** daemon

Note: Draw client → client stub → kernel → network → kernel → server stub → procedure, and back. Examples: NFS, gRPC, Java RMI.

---

## Virtual machine

- Abstract one computer's hardware into **several execution environments**
- **Host** = physical hardware
- **VMM / hypervisor** = creates and runs VMs
- **Guest** = OS running inside a VM
- History: IBM **VM/370** (1972)

Note: Draw the two-panel figure: (a) processes / kernel / hardware; (b) three guest kernels on VM1–VM3 on a VMM on hardware.

---

## Benefits

- **Isolation:** a crash or virus stays in one guest
- Several **different OSs** on one machine
- **Consolidation:** fewer physical servers
- Safe **OS development and testing**
- **Snapshots, cloning, live migration**
- Foundation of **cloud computing**

Note: Ask the class for one drawback: overhead (especially I/O), and the host is a single point of failure.

---

## Hypervisor types

| | Type 1 (bare metal) | Type 2 (hosted) |
|---|---|---|
| Runs on | hardware directly | a host OS |
| Examples | VMware ESXi, Xen, Hyper-V, KVM | VirtualBox, VMware Workstation, Parallels |
| Speed | high | lower |
| Used in | data centres, cloud | laptops, labs |

Type 0: firmware partitions (IBM LPAR, Oracle LDOM)

Note: The one-sentence answer: type 1 sits on bare metal, type 2 runs as an app on an OS. Ask: "Which type is the VirtualBox in our lab?" Type 2.

---

## Related ideas

| Term | Meaning |
|---|---|
| Paravirtualisation | guest modified, uses hypercalls (Xen) |
| Emulation | different CPU ISA, translated (QEMU, Rosetta) |
| JVM / .NET CLR | programming-environment VM |
| Container | shares host kernel (Docker) |

Note: VM vs container is a hot interview question: containers are lighter and faster to start but every container uses the host's kernel.

---

## How a guest kernel runs

- Guest kernel actually runs in **real user mode**
- Privileged instruction → **trap** → VMM **emulates** it
- Non-trapping special instructions → **binary translation** (VMware)
- **Hardware assist:** Intel VT-x, AMD-V; nested page tables (EPT/RVI)

Note: Analogy: the guest kernel is an actor playing a king; when he gives a "royal order", the director (VMM) steps in and decides what really happens.

---

## Exam patterns

- Define socket; how is it identified?
- Client–server **sequence** + code sketch
- Stream vs datagram; sockets vs RPC
- VM definition + **figure** + benefits
- **Type 1 vs type 2** with examples
- VM vs container; JVM; trap-and-emulate

Note: Remind students: always draw the figure; label host, VMM, guest; give one product name for each hypervisor type.

---

## Summary

- Socket = **IP + port**; connection = pair of sockets
- Server: socket, bind, listen, **accept**; client: socket, **connect**
- Sockets are low-level; RPC adds stubs, XDR, binding
- VM: host + **hypervisor** + guests
- Type 1 bare metal · Type 2 hosted · containers share the kernel

**Exercise:** classify each: VMware ESXi, VirtualBox, Docker, JVM, Xen, Hyper-V.

Note: Exercise answer: ESXi type 1; VirtualBox type 2; Docker container (shared kernel, not a hypervisor); JVM programming-environment VM; Xen type 1 (also known for paravirtualisation); Hyper-V type 1.
