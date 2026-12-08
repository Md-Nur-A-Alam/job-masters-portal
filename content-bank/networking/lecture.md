## Why networking matters in bank and govt ICT exams

Networking is asked in almost every Bangladesh Bank IT / AD (ICT) paper: layers, devices, IP addressing and port numbers. Learn the tables below by heart.
(ব্যাংক ও সরকারি আইসিটি পরীক্ষায় নেটওয়ার্কিং প্রায় প্রতিবারই আসে: লেয়ার, ডিভাইস, আইপি অ্যাড্রেস ও পোর্ট নম্বর।)

![OSI model layers](/bank/img/osi.svg)


![TCP/IP and OSI layers](/bank/img/tcpip.svg)

## OSI model: remember "Please Do Not Throw Sausage Pizza Away"

Physical, Data link, Network, Transport, Session, Presentation, Application (layer 1 to 7).

| Layer | Data unit | Device / example |
|---|---|---|
| 1 Physical | Bit | Hub, repeater, cable |
| 2 Data link | Frame | Switch, bridge, NIC (MAC address) |
| 3 Network | Packet | Router, IP, ICMP |
| 4 Transport | Segment | TCP, UDP, ports |
| 5-7 | Data | HTTP, FTP, SMTP, DNS, TLS |

The TCP/IP model has 4 layers: Application, Transport, Internet, Network access.

## IP addressing

IPv4 is 32 bits (4 octets). IPv6 is 128 bits, written in hexadecimal.

| Class | First octet | Default mask | Use |
|---|---|---|---|
| A | 1-126 | 255.0.0.0 (/8) | Very large networks |
| B | 128-191 | 255.255.0.0 (/16) | Medium |
| C | 192-223 | 255.255.255.0 (/24) | Small |
| D | 224-239 | n/a | Multicast |
| E | 240-255 | n/a | Reserved |

127.0.0.0/8 is loopback. Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.

**Subnetting.** Hosts per subnet = 2^h - 2, where h is the number of host bits. /26 leaves 6 host bits, so 62 hosts. /30 gives 2 hosts (point-to-point link).

## Common ports and protocols

| Port | Protocol | Port | Protocol |
|---|---|---|---|
| 20/21 | FTP | 25 | SMTP |
| 22 | SSH | 53 | DNS |
| 23 | Telnet | 67/68 | DHCP |
| 80 | HTTP | 110 | POP3 |
| 143 | IMAP | 443 | HTTPS |
| 3389 | RDP | 161 | SNMP |

**TCP** is connection-oriented, reliable (three-way handshake: SYN, SYN-ACK, ACK). **UDP** is connectionless and fast (DNS queries, streaming, VoIP).

## Devices and topologies

- **Hub**: broadcasts to all ports (one collision domain). **Switch**: forwards by MAC, one collision domain per port. **Router**: connects networks by IP, one broadcast domain per interface.
- **Topologies**: bus, star (most common today), ring, mesh (n(n-1)/2 links), tree, hybrid.
- **Network types**: PAN, LAN, MAN, WAN. **Media**: twisted pair, coaxial, fibre (fastest, immune to EMI).

## Other must-knows

- **ARP** maps IP to MAC; **RARP** the reverse. **DHCP** assigns IPs automatically. **NAT** lets private addresses share a public one. **VPN** is an encrypted tunnel. **VLAN** splits a switch into logical networks.
- **Routing protocols**: RIP (hop count, distance vector), OSPF (link state, Dijkstra), BGP (between autonomous systems, the internet's routing).
- **Wi-Fi**: IEEE 802.11 (a/b/g/n/ac/ax); Ethernet is 802.3; Bluetooth is 802.15.
