# dld | Digital Logic Design | 4
>> topics:arch
>> bank:digital-logic
>> bank:number-systems
>> url:/materials?open=digital-logic%2FDLD.pdf | DLD PDF (Labid Bhai)

@1 Number systems, codes, Boolean algebra and gates
! Number systems and conversions :: binary, octal, decimal, hexadecimal; integer and fractional conversion; binary arithmetic
> learn:arch/number-systems-codes
? [m] Convert (245.625)10 to binary, octal and hexadecimal.
? [m] Convert (3A.C)16 to decimal and to binary.
? [m] Find the base r if (121)r = (144)8.
? [m] Add and subtract: 101101 + 11011 and 110010 − 10111 in binary.
! Complements and signed numbers :: 1's and 2's complement; r's and (r−1)'s complement; sign-magnitude; overflow detection; range of n-bit numbers
? [m] Perform 25 − 38 using 8-bit 2's complement and interpret the result.
? [m] What is the range of an 8-bit 2's complement number? (−128 to +127)
? [w] Why is 2's complement preferred over 1's complement?
? [w] How is overflow detected in 2's complement addition?
! Binary codes :: BCD (8421), Excess-3, Gray code, ASCII, Unicode, parity bit; weighted vs non-weighted codes
? [m] Convert binary 1011 to Gray code and Gray 1110 back to binary.
? [m] Represent 395 in BCD and in Excess-3.
? [w] Why is Gray code used? Is it weighted?
? [q] Which code is self-complementing? (Excess-3)
! Boolean algebra and De Morgan's laws :: postulates and theorems; duality; De Morgan; simplification by algebra; consensus theorem
> learn:arch/boolean-algebra-logic-gates
? [m] Simplify F = AB + A(B + C) + B(B + C) using Boolean algebra.
? [m] Prove: A + A'B = A + B.
? [w] State and prove De Morgan's theorems with truth tables.
! Logic gates and universal gates :: AND, OR, NOT, NAND, NOR, XOR, XNOR truth tables; why NAND/NOR are universal; implementing gates with NAND only and NOR only
? [w] Why are NAND and NOR called universal gates? Implement AND, OR and NOT using only NAND.
? [m] Implement F = AB + CD using NAND gates only.
? [w] Write the truth table and expression for XOR and XNOR. Where is XOR used?

@2 Canonical forms and minimisation
! SOP, POS, minterms and maxterms :: canonical and standard forms; conversion between them; Σm and ΠM notation
? [m] Express F = A + B'C in sum of minterms and product of maxterms.
? [w] Differentiate SOP and POS forms.
? [m] Convert F(A, B, C) = Σm(1, 3, 5, 7) to POS form.
! Karnaugh map :: 2-, 3- and 4-variable K-maps; grouping rules; prime and essential prime implicants; don't-care conditions; POS from K-map
> learn:arch/minimisation
? [m] Simplify F(A, B, C, D) = Σm(0, 1, 2, 5, 8, 9, 10) using a K-map.
? [m] Simplify F = Σm(1, 3, 7, 11, 15) + d(0, 2, 5) using a K-map.
? [m] Find the minimal POS of F = ΠM(0, 2, 3, 4, 5, 6).
? [w] What are prime implicants and essential prime implicants?
+ Quine–McCluskey (tabulation) method :: grouping by number of 1s; combining; prime implicant chart
? [m] Simplify F = Σm(0, 1, 2, 5, 6, 7, 8, 9, 10, 14) using the Quine–McCluskey method.
? [w] When is the tabulation method better than a K-map?

@3 Combinational circuits
! Adders and subtractors :: half adder, full adder (expressions and circuits); half and full subtractor; n-bit parallel adder; adder-subtractor using XOR; carry look-ahead adder; BCD adder
> learn:arch/combinational-circuits
? [w] Design a full adder using two half adders and an OR gate.
? [w] Design a 4-bit adder-subtractor circuit and explain the role of the XOR gates.
? [w] What is a carry look-ahead adder? Why is it faster than a ripple carry adder?
? [m] Write the sum and carry expressions of a full adder and implement it with NAND gates.
! Multiplexer, demultiplexer, encoder and decoder :: 4×1 and 8×1 MUX; implementing functions with MUX; DEMUX; 3×8 decoder; implementing functions with decoder; priority encoder
? [m] Implement F(A, B, C) = Σm(1, 3, 5, 6) using a 4×1 multiplexer.
? [m] Implement a full adder using a 3×8 decoder and OR gates.
? [w] Differentiate encoder and decoder. What is a priority encoder?
? [w] Differentiate multiplexer and demultiplexer.
+ Comparators and code converters :: 1-bit and 2-bit magnitude comparator; BCD-to-Excess-3; binary-to-Gray converter; seven-segment decoder
? [w] Design a 2-bit magnitude comparator.
? [w] Design a binary-to-Gray code converter for 4 bits.
~ Programmable logic :: ROM, PLA, PAL; implementing functions with PLA
> learn:arch/programmable-logic
? [w] Differentiate PLA and PAL.

@4 Sequential circuits
! Latches and flip-flops :: SR latch; clocked SR, D, JK, T flip-flops; characteristic tables and equations; race-around condition; master–slave JK; edge vs level triggering
> learn:arch/sequential-circuits
? [w] Differentiate combinational and sequential circuits.
? [w] Differentiate latch and flip-flop.
? [w] What is the race-around condition in a JK flip-flop and how does a master–slave arrangement remove it?
? [w] Write the characteristic table, characteristic equation and excitation table of the JK and T flip-flops.
! Registers and shift registers :: SISO, SIPO, PISO, PIPO; universal shift register; applications
? [w] Explain the four types of shift registers with diagrams.
? [m] How many clock pulses are needed to load 4 bits serially into a SISO register and read them out?
! Counters :: asynchronous (ripple) vs synchronous counters; up/down counter; mod-N counter; ring and Johnson counters; design using JK/T flip-flops
? [w] Differentiate asynchronous and synchronous counters.
? [m] Design a synchronous mod-6 counter using JK flip-flops.
? [m] How many flip-flops are needed for a mod-12 counter? (4)
? [w] Differentiate ring counter and Johnson counter. How many states does each have for n flip-flops?
+ Sequential circuit design and analysis :: state diagram, state table; Mealy vs Moore; sequence detector
? [w] Differentiate Mealy and Moore machines.
? [m] Design a sequence detector for 101 (overlapping) using D flip-flops.
~ ADC, DAC and logic families :: weighted resistor and R-2R DAC; successive approximation ADC; TTL vs CMOS; fan-in, fan-out, propagation delay
? [w] Explain an R-2R ladder DAC.
? [w] Compare TTL and CMOS logic families.
