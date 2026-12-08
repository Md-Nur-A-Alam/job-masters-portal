## Computer fundamentals and architecture

The classic bank-exam topic: generations, parts of the CPU, memory types, storage and ports.
(কম্পিউটারের প্রজন্ম, সিপিইউ, মেমোরি, স্টোরেজ ও পোর্ট: ব্যাংক পরীক্ষার ক্লাসিক টপিক।)


![Instruction cycle](/bank/img/cpu-cycle.svg)

## Generations

| Gen | Period | Technology |
|---|---|---|
| 1st | 1940-56 | Vacuum tubes (ENIAC, UNIVAC) |
| 2nd | 1956-63 | Transistors |
| 3rd | 1964-71 | Integrated circuits (IC) |
| 4th | 1971-present | Microprocessors (VLSI) |
| 5th | Present and beyond | Artificial intelligence |

Charles Babbage is the father of the computer (Analytical Engine); Ada Lovelace wrote the first program; von Neumann proposed the stored-program concept.

## CPU and instruction cycle

- **ALU** does arithmetic and logic; **Control Unit (CU)** directs operations; **registers** are the fastest storage in the CPU.
- Key registers: **PC** (address of next instruction), **IR** (current instruction), **MAR** (memory address), **MDR** (data), **Accumulator**.
- **Fetch, decode, execute** is the instruction cycle. Clock speed is in Hz (GHz).
- **CISC** (many complex instructions, Intel x86) vs **RISC** (few simple instructions, ARM). **Pipelining** overlaps instruction stages.
- **Buses**: address bus (unidirectional), data bus (bidirectional), control bus. A 16-bit address bus addresses 64 KB; 32-bit addresses 4 GB.

## Memory hierarchy

Registers > Cache (SRAM; L1, L2, L3) > RAM (DRAM) > SSD/HDD > tape. Faster means smaller and costlier.

| Memory | Facts |
|---|---|
| RAM | Volatile, read/write. DRAM needs refresh; SRAM is faster (cache) |
| ROM | Non-volatile. PROM, EPROM (UV erase), EEPROM (electrical), Flash |
| BIOS | Firmware that boots the computer (in ROM/flash) |
| Virtual memory | Disk used as an extension of RAM |

## Storage and I/O

- **HDD** (spinning platters) vs **SSD** (flash, faster, no moving parts). Optical: CD (700 MB), DVD (4.7 GB), Blu-ray (25 GB).
- **RAID 0** striping (speed, no fault tolerance); **RAID 1** mirroring; **RAID 5** striping with distributed parity (min 3 disks); **RAID 10** mirrored stripes.
- Ports: **USB**, **HDMI** (digital audio and video), VGA (analog video), Ethernet RJ-45, PS/2.
- Input: keyboard, mouse, scanner, OCR, OMR, MICR (cheques; used in banks), barcode reader. Output: monitor, printer, plotter.
- **Flynn's classes**: SISD, SIMD, MISD, MIMD. **Harvard** architecture has separate instruction and data memory; **von Neumann** shares one.
