# arch | Computer Architecture | 3
>> topics:arch
>> bank:computer-architecture

@1 Organisation, instructions and performance
! Basic computer organisation :: CPU (ALU, CU, registers); buses (address, data, control); von Neumann vs Harvard architecture; stored-program concept; computer architecture vs organisation
? [w] Differentiate computer architecture and computer organisation.
? [w] Differentiate von Neumann and Harvard architecture.
? [w] Explain the functions of the PC, IR, MAR, MDR and accumulator.
? [m] A CPU has a 32-bit address bus. How much memory can it address? (4 GB)
! Instruction cycle and instruction formats :: fetch–decode–execute cycle; micro-operations; zero-, one-, two- and three-address instructions; opcode and operand fields
? [w] Explain the instruction cycle with a diagram.
? [m] Evaluate X = (A + B) × (C + D) using three-, two-, one- and zero-address instructions.
? [m] An instruction is 32 bits with a 7-bit opcode and two register fields of 5 bits each. How many bits remain for the immediate field? (15)
! Addressing modes :: immediate, direct, indirect, register, register indirect, indexed, relative, base-register
? [w] Explain the addressing modes with one example each.
? [m] Given memory contents and register values, find the effective address and operand for each addressing mode.
! RISC vs CISC :: characteristics; examples (ARM, MIPS vs x86)
> learn:arch/mips-isa-datapath
? [w] Differentiate RISC and CISC.
? [v] Is ARM RISC or CISC? Is x86?
+ Performance measurement :: clock rate; CPI; MIPS; execution time = IC × CPI / clock rate; Amdahl's law; benchmarks
> learn:arch/performance-measurement
? [m] A program has 10⁹ instructions, CPI 2, clock 2 GHz. Find the execution time. (1 s)
? [m] 40% of a task can be sped up 10×. Find the overall speedup by Amdahl's law. (≈ 1.56)
? [m] Compute the average CPI and MIPS from a given instruction mix.

@2 Memory hierarchy and cache
! Memory hierarchy :: registers, cache, main memory, secondary storage; locality of reference; access time vs cost vs capacity; RAM types (SRAM vs DRAM); ROM types
> learn:arch/memory-hierarchy-i-o
? [w] Draw the memory hierarchy and explain why it works (locality of reference).
? [w] Differentiate SRAM and DRAM.
? [w] Differentiate PROM, EPROM and EEPROM.
! Cache memory and mapping :: hit, miss, hit ratio; direct, fully associative and set-associative mapping; tag/index/offset bits; replacement (LRU, FIFO); write-through vs write-back
> learn:arch/cache-memory
? [m] Main memory 64 KB, cache 2 KB, block 16 bytes, direct mapped: find the tag, index and offset bits.
? [m] Same memory with 4-way set-associative mapping: find the tag, set and offset bits.
? [m] Cache access 10 ns, memory access 100 ns, hit ratio 0.9: find the average memory access time.
? [w] Differentiate write-through and write-back policies.
? [w] Compare direct, associative and set-associative mapping.
+ Virtual memory and TLB (architecture view) :: address translation hardware; TLB; page table in hardware (links with OS)
? [w] What is a TLB and how does it speed up address translation?
+ Secondary storage :: magnetic disk structure; access time; SSD vs HDD
? [m] A disk rotates at 7200 RPM. What is the average rotational latency? (≈ 4.17 ms)
? [w] Compare SSD and HDD.

@3 Pipelining, I/O and parallelism
! Pipelining :: stages; speedup and throughput; ideal speedup; hazards (structural, data, control); forwarding; stalls; branch prediction
> learn:arch/pipelining-hazards
? [m] A 5-stage pipeline executes 100 instructions. With each stage taking 1 ns, find the time with and without pipelining and the speedup.
? [w] Explain the three types of pipeline hazards and how each is handled.
? [w] What is data forwarding (bypassing)?
? [w] Differentiate RAW, WAR and WAW hazards.
! I/O organisation :: programmed I/O; interrupt-driven I/O; DMA; I/O vs memory-mapped I/O; interrupt handling and priority
? [w] Compare programmed I/O, interrupt-driven I/O and DMA.
? [w] Differentiate isolated (I/O-mapped) I/O and memory-mapped I/O.
? [w] Explain how DMA transfers a block of data.
+ Microprocessor 8086 basics :: registers; segmentation; physical address calculation; flags; BIU and EU
> learn:arch/microprocessor-8086
? [m] CS = 2000H and IP = 0100H. Find the physical address. (20100H)
? [w] Explain the 8086 flag register.
? [w] Differentiate the BIU and the EU of 8086.
~ Parallel processing :: Flynn's taxonomy (SISD, SIMD, MISD, MIMD); multicore; GPU; superscalar; shared vs distributed memory
? [w] Explain Flynn's classification with examples.
? [w] Differentiate multicore and multiprocessor systems.
~ Embedded systems :: microcontroller vs microprocessor; embedded system characteristics
> learn:arch/embedded-systems
? [w] Differentiate microprocessor and microcontroller.
