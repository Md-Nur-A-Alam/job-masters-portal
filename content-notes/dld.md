---
title: Digital Logic Design
bn: ডিজিটাল লজিক ডিজাইন
source: Cloud IT Solution (Nipun), pages 410–435 · Lecture notes from Labid Bhai (10th batch)
pdf: digital-logic/DLD.pdf
---

@@page 410

## Digital computer

- A digital computer can be considered as a digital system that performs various computational tasks.
- The first electronic digital computer was developed in the late 1940s and was used mainly for numerical computations.
- By convention, digital computers use the **binary number system**, which has two digits: 0 and 1. A binary digit is called a **bit**.
- A computer system is divided into two functional entities: **hardware** and **software**.
- The hardware consists of all the electronic components and electromechanical devices that make up the physical device.
- The software consists of the instructions and data that the computer manipulates to perform data-processing tasks.

### Block diagram of a digital computer

Random Access Memory ⇅ Central Processing Unit ⇅ Input-Output Processor; Input devices → IOP → Output devices.

- The **CPU** contains an arithmetic and logic unit (ALU) for manipulating data, a number of registers for storing data, and a control circuit for fetching and executing instructions.
- The **memory unit** stores instructions and data.
- **RAM** is used for real-time processing of the data.
- **Input-output devices** take input from the user and display the final results.
- I/O devices connected to the computer include the keyboard, mouse, terminals, magnetic disk drives and other communication devices.

## Logic gates

*[Combined (SO-IT/ICT)-2019]*

- Logic gates are the main structural part of a digital system.
- A logic gate is a block of hardware that produces a binary 1 or 0 output when its input logic requirements are satisfied.

@@page 411

- Each gate has a distinct graphic symbol, and its operation can be described by an algebraic expression.
- The seven basic logic gates are: **AND, OR, XOR, NOT, NAND, NOR and XNOR**.
- The relationship between the input and output variables of each gate can be shown in tabular form by a **truth table**.
- Each gate has one or two binary inputs (A and B) and one binary output.

**Types of logic gate:** AND, OR, NOT, NAND, NOR, XOR (and XNOR).

### AND gate

Performs the AND operation. It has n inputs (n ≥ 2) and one output. The output is 1 **only when all inputs are 1**.

$Y = A \text{ AND } B \text{ AND } C \dots = A \cdot B \cdot C \dots = ABC\dots$

*Symbol: a D-shaped gate (flat input side, round output side).*

| A | B | Y = AB |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

### OR gate

Performs the OR operation. It has n inputs (n ≥ 2) and one output. The output is 1 when **at least one input is 1**.

$Y = A \text{ OR } B \text{ OR } C \dots = A + B + C \dots$

@@page 412

*Symbol: a curved, shield-shaped gate with a pointed output.*

| A | B | Y = A + B |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

> **Book note:** the book's OR truth table heads the output column "AB"; it should be A + B.

### NOT gate

Also called an **inverter**. It has one input A and one output Y.

$Y = \text{NOT } A = \overline{A}$

*Symbol: a triangle with a small bubble at the output.*

| A | Y |
|---|---|
| 0 | 1 |
| 1 | 0 |

### NAND gate

A NOT-AND operation is called NAND. It has n inputs (n ≥ 2) and one output.

$Y = \overline{A \cdot B \cdot C \dots}$

**A NAND gate gives 0 only when all of its inputs are 1.**

*Symbol: an AND gate followed by a NOT gate, drawn as an AND gate with a bubble at the output.*

@@page 413

| A | B | Y = $\overline{A \cdot B}$ |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

### NOR gate

A NOT-OR operation is called NOR. It has n inputs (n ≥ 2) and one output. **The output is 1 only when all inputs are 0.**

$Y = \overline{A + B + C \dots}$

*Symbol: an OR gate followed by a NOT gate ("NOR using basic logic gates"), drawn as an OR gate with a bubble at the output.*

| A | B | A + B | Y = $\overline{A + B}$ |
|---|---|---|---|
| 0 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 0 |

> **Book note:** the book's NOR table prints the A + B column as 1, 0, 0, 0, which is really the NOR output. The table above shows both columns correctly.

### XOR gate

XOR (Ex-OR) is a special type of gate used in the **half adder, full adder and subtractor**. It is abbreviated as EX-OR or X-OR. It has n inputs (n ≥ 2) and one output. For two inputs, **the output is 1 when the inputs are different**.

$Y = A \oplus B = \overline{A}B + A\overline{B}$

**Logic diagram using basic gates:** A and $\overline{B}$ go into one AND gate (giving $A\overline{B}$), $\overline{A}$ and B go into another AND gate (giving $\overline{A}B$), and an OR gate combines them: $A\overline{B} + \overline{A}B$.

@@page 414

*Symbol: an OR gate with an extra curved line on the input side.*

| A | B | Y = $\overline{A}B + A\overline{B}$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

### XNOR gate

XNOR (Ex-NOR) is also used in the half adder, full adder and subtractor. It is abbreviated as EX-NOR or X-NOR. It has n inputs (n ≥ 2) and one output. For two inputs, **the output is 1 when the inputs are equal** (it is an *equality detector*).

$Y = \overline{A \oplus B} = AB + \overline{A}\,\overline{B}$

*Symbol: an XOR gate with a bubble at the output.*

| A | B | Y = $AB + \overline{A}\,\overline{B}$ |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

### Quick summary of all gates

| A | B | AND | OR | NAND | NOR | XOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

## NAND and NOR: universal gates

*[BSEC-2018] [Bangladesh National Parliament Secretariat-2014]*

- NAND and NOR are called **universal gates** because all the other gates (AND, OR, NOT, XOR, XNOR) can be made from them.
- Any basic gate can be implemented using only NAND gates or only NOR gates.

@@page 415

### NAND gate implementation

| Gate wanted | How to build it with NAND gates | Gates needed |
|---|---|---|
| NOT | Join both inputs of one NAND: $\overline{A \cdot A} = \overline{A}$ | 1 |
| AND | NAND, then a NAND used as NOT: $\overline{\overline{A \cdot B}} = AB$ | 2 |
| OR | Invert each input with a NAND, then NAND them: $\overline{\overline{A} \cdot \overline{B}} = A + B$ | 3 |

### NOR gate implementation

| Gate wanted | How to build it with NOR gates | Gates needed |
|---|---|---|
| NOT | Join both inputs of one NOR: $\overline{A + A} = \overline{A}$ | 1 |
| OR | NOR, then a NOR used as NOT: $\overline{\overline{A + B}} = A + B$ | 2 |
| AND | Invert each input with a NOR, then NOR them: $\overline{\overline{A} + \overline{B}} = AB$ | 3 |

> **Extra:** XOR needs **4 NAND gates** (or 5 NOR gates); XNOR needs 4 NOR gates (or 5 NAND gates). These counts are common MCQs.

## De Morgan's theorems

*[DESCO-2018]*

De Morgan suggested two theorems that are extremely useful in Boolean algebra.

**Theorem 1:** the left-hand side is a NAND gate with inputs A and B; the right-hand side is an OR gate with inverted inputs.

$\overline{A \cdot B} = \overline{A} + \overline{B}$  →  **NAND = bubbled OR**

@@page 416

This OR gate (with bubbles on its inputs) is called a **bubbled OR**. A NAND gate with output $Y = \overline{AB}$ is the same as two NOT gates feeding an OR gate: $Y = \overline{A} + \overline{B}$.

**Verification of De Morgan's first theorem:**

| A | B | $\overline{AB}$ | $\overline{A}$ | $\overline{B}$ | $\overline{A} + \overline{B}$ |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 1 |
| 0 | 1 | 1 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 0 | 0 | 0 |

The $\overline{AB}$ and $\overline{A} + \overline{B}$ columns are equal in every row, so the theorem holds.

**Theorem 2:** the left-hand side is a NOR gate with inputs A and B; the right-hand side is an AND gate with inverted inputs.

$\overline{A + B} = \overline{A} \cdot \overline{B}$  →  **NOR = bubbled AND**

This AND gate is called a **bubbled AND**.

@@page 417

A NOR gate with output $Y = \overline{A + B}$ is the same as two NOT gates feeding an AND gate: $Y = \overline{A} \cdot \overline{B}$.

**Verification of De Morgan's second theorem:**

| A | B | $\overline{A + B}$ | $\overline{A}$ | $\overline{B}$ | $\overline{A} \cdot \overline{B}$ |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 0 | 0 |
| 1 | 0 | 0 | 0 | 1 | 0 |
| 1 | 1 | 0 | 0 | 0 | 0 |

> **Memory trick:** "break the bar, change the sign". For n variables: $\overline{A + B + C} = \overline{A}\,\overline{B}\,\overline{C}$ and $\overline{ABC} = \overline{A} + \overline{B} + \overline{C}$.

## Laws of Boolean algebra

| Law | Statements |
|---|---|
| Complementation | $\overline{0} = 1$; $\overline{1} = 0$; if A = 0 then $\overline{A} = 1$; if A = 1 then $\overline{A} = 0$; $\overline{\overline{A}} = A$ |
| AND laws | A·0 = 0; A·1 = A; A·A = A; $A \cdot \overline{A} = 0$ |
| OR laws | A + 0 = A; A + 1 = 1; A + A = A; $A + \overline{A} = 1$ |
| Commutative | A + B = B + A; A·B = B·A |
| Associative | (A + B) + C = A + (B + C); (A·B)·C = A·(B·C) |
| Distributive | A(B + C) = AB + AC; A + BC = (A + B)(A + C) |

@@page 418

| Law | Statements |
|---|---|
| Absorption | A + A·B = A(1 + B) = A (using 1 + B = 1); A(A + B) = A |
| Idempotence | A·A = A; A + A = A |

> **Extra:** two more results used all the time: $A + \overline{A}B = A + B$ and $A(\overline{A} + B) = AB$.

### Consensus theorem

**Prove that** $AB + \overline{A}C + BC = AB + \overline{A}C$

$LHS = AB + \overline{A}C + BC$

$= AB + \overline{A}C + BC(A + \overline{A})$  (since $A + \overline{A} = 1$)

$= AB + \overline{A}C + ABC + \overline{A}BC$

$= AB(1 + C) + \overline{A}C(1 + B)$

$= AB + \overline{A}C = RHS$  (OR law: 1 + B = 1)

The term BC is the **consensus** (redundant) term.

### Minimization of a Boolean function

A Boolean function can be simplified by the following procedure:

1. Obtain the truth table and write the output in canonical or standard form.
2. Generate the K-map.
3. Determine the prime implicants.
4. Find the minimum set of prime implicants.

## Practice problems

**1. A ____ gate gives the output 1 only if all the input signals are 1.**
a) AND · b) OR · c) EXOR · d) NOR — **Answer: a**

**2. Which gate gives 0 when both of its inputs are 1?**
a) AND · b) OR · c) NAND · d) EXOR — **Answer: c** *(XOR also gives 0 for 1, 1; the expected answer is NAND)*

**3. The universal gate that can be used to implement any Boolean expression is ____.**
a) NAND · b) EXOR · c) OR · d) AND — **Answer: a**

**4. The expression of an EXOR gate is ____.**
a) $\overline{A}B + A\overline{B}$ · b) $AB + \overline{A}\,\overline{B}$ · c) A + A·B · d) $\overline{A} + \overline{B}$ — **Answer: a**

**5. How many AND gates are required to realize Y = AB + BC?**
a) 4 · b) 8 · c) 1 · d) 2 — **Answer: d** *(Y = B(A + C) needs only one AND and one OR, but as written it needs 2)*

**6. The ____ gate is an OR gate followed by a NOT gate.**
a) NAND · b) EXOR · c) NOR · d) EXNOR — **Answer: c**

**7. There are 2 universal gates.**
a) True · b) False — **Answer: a**

## K-map (Karnaugh map)

*[BPSC-2018]*

Karnaugh introduced an easy method for simplifying Boolean functions, known as the **Karnaugh map** or **K-map** method. It is a graphical method that has $2^n$ cells for n variables.

### Two-variable K-map

Variables Y (rows) and Z (columns):

| Y \ Z | 0 | 1 |
|---|---|---|
| 0 | m0 | m1 |
| 1 | m2 | m3 |

or written in one row with YZ = 00, 01, 11, 10 → m0, m1, m3, m2.

> **Remember:** the columns go 00, 01, **11, 10** (Gray code order), so that neighbouring cells differ in only one variable. That is why m3 comes before m2.

@@page 419

### Three-variable K-map

| X \ YZ | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | m0 | m1 | m3 | m2 |
| 1 | m4 | m5 | m7 | m6 |

### Four-variable K-map

| WX \ YZ | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 00 | m0 | m1 | m3 | m2 |
| 01 | m4 | m5 | m7 | m6 |
| 11 | m12 | m13 | m15 | m14 |
| 10 | m8 | m9 | m11 | m10 |

> **Grouping rules:** group 1s (for SOP) or 0s (for POS) in rectangles of 1, 2, 4, 8 or 16 cells; make each group as large as possible and use as few groups as possible; groups may overlap and **wrap around** the edges (left–right, top–bottom, and the four corners).

### Example 1 (SOP)

**Simplify** $f(W, X, Y, Z) = W X' Y' + W Y + W' Y Z'$ **using a K-map.**

Mark the 1s: $WX'Y'$ → m8, m9; $WY$ → m10, m11, m14, m15; $W'YZ'$ → m2, m6.

| WX \ YZ | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 00 | | | | 1 |
| 01 | | | | 1 |
| 11 | | | 1 | 1 |
| 10 | 1 | 1 | 1 | 1 |

Groups:
- Row WX = 10 (m8, m9, m11, m10) → $WX'$
- Columns 11 and 10 of rows 11 and 10 (m15, m14, m11, m10) → $WY$
- Column YZ = 10, all four rows (m2, m6, m14, m10) → $YZ'$

**Simplified function:** $f = WX' + WY + YZ'$

### Example 2 (POS)

**Simplify** $f(X, Y, Z) = \prod M(0, 1, 2, 4)$ **using a K-map.**

@@page 420

Put 0s in cells 0, 1, 2 and 4:

| X \ YZ | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | 0 | 0 | | 0 |
| 1 | 0 | | | |

Groups of 0s (for a group, write a variable **uncomplemented if it is 0** and complemented if it is 1, then OR them):
- m0, m1 (X = 0, Y = 0) → $(X + Y)$
- m0, m2 (X = 0, Z = 0, wrapping around the row) → $(X + Z)$
- m0, m4 (Y = 0, Z = 0) → $(Y + Z)$

**Simplified function:** $f = (X + Y)(Y + Z)(Z + X)$

### Ways to simplify a Boolean function

- Algebraic method
- Karnaugh map technique
- Quine–McCluskey (tabulation) method
- Variable entered mapping (VEM) technique

## MOS logic

MOSFETs have become very popular for logic circuits because of their **high density of fabrication and low power dissipation**. When MOS devices are used in logic circuits, there can be circuits that use only p-channel or only n-channel devices; these are called **PMOS** and **NMOS** logic. It is also possible to fabricate enhancement-mode p-channel and n-channel MOS devices on the same chip. These are called complementary MOSFETs, and logic based on them is called **CMOS logic**. The power dissipation of CMOS is extremely small, so CMOS logic has become very popular.

## CMOS logic

A complementary MOSFET (CMOS) is made by connecting a **p-channel and an n-channel MOSFET in series**, with the drains tied together; the output is taken at the common drain. The input is applied at the common gate formed by joining the two gates. In CMOS, p-channel and n-channel enhancement MOS devices are fabricated on the same chip, which makes fabrication more complicated and reduces packing density.

Because its power consumption is negligibly small, CMOS is ideal for **battery-operated systems**. Its speed is limited by substrate capacitance. To reduce this, the technology called **silicon on sapphire (SOS)** is used in microprocessor fabrication; it uses an insulating substrate (sapphire). CMOS has become the most popular in MSI and LSI and is the only practical logic for

@@page 421

the fabrication of VLSI devices. CMOS provides NOR, NAND and inverter gates, so AND = NAND + inverter, OR = NOR + inverter, and so on.

| 2-input CMOS gate | p-channel transistors (pull-up, to Vdd) | n-channel transistors (pull-down, to ground) |
|---|---|---|
| NAND | Q1, Q2 in **parallel** | Q3, Q4 in **series** |
| NOR | Q1, Q2 in **series** | Q3, Q4 in **parallel** |

*(The book shows the transistor diagrams of both gates; each uses 4 transistors.)*

## Combinational and sequential circuits

Digital circuits are divided into two broad categories:

- Combinational circuits
- Sequential circuits

### Combinational circuit

A combinational circuit combines different gates, for example an encoder, decoder, multiplexer and demultiplexer. Its characteristics:

- The output at any instant depends **only on the inputs present at that time**.
- It **does not use any memory**. The previous state of the input has no effect on the present state of the circuit.
- It can have n inputs and m outputs.

*Block diagram: input X (n lines) → combinational circuit → output Z = F(X) (m lines).*

### Combinational logic design

The design of a combinational circuit starts from the problem statement and ends with a gate-level circuit diagram.

@@page 422

The design procedure has these steps:

1. From the specification, determine the number of input and output variables required.
2. Assign letter symbols to the inputs and outputs.
3. Derive the truth table that defines the relationship between inputs and outputs.
4. Obtain the simplified Boolean function for each output, using a K-map or algebra.
5. Draw the logic diagram for the simplified expressions.

We discuss combinational circuits under these categories:

- Arithmetic circuits
- Code converters
- Data processing circuits

The design requirements of a combinational circuit may be given as:

- A set of statements
- A Boolean expression
- A truth table

### Classification of combinational logic circuits

| Arithmetic & logical functions | Data transmission | Code converters |
|---|---|---|
| Adders, subtractors, comparators, PLDs | Multiplexers, demultiplexers, encoders, decoders | Binary, BCD, 7-segment |

## Arithmetic circuits

Arithmetic circuits perform arithmetic operations. The most common operation is **addition**.

### Half adder

A half adder is a combinational circuit with **two inputs and two outputs**. It adds two single-bit binary numbers A and B. It is the basic building block for adding two single-bit numbers. Its two outputs are **sum** and **carry**.

| A | B | Sum | Carry |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

@@page 423

**Equations:**

$S = A\overline{B} + \overline{A}B = A \oplus B$ (A XOR B)

$C = AB$

**Circuit using basic gates:** two AND gates make $A\overline{B}$ and $\overline{A}B$ (with two NOT gates) and an OR gate gives the Sum; a third AND gate gives the Carry.

**Circuit using an XOR gate:** one XOR gate (S) and one AND gate (C). This is the standard half adder.

> **Drawback:** a half adder has no input for a carry coming from a lower bit, so it can add only the least significant bits.

### Full adder

*[Engineering college under PSC-2017]*

A full adder overcomes the drawback of the half adder. It adds two one-bit numbers A and B **and a carry $C_{in}$**. It is a combinational circuit with **three inputs and two outputs**.

| A | B | $C_{in}$ | S | $C_{out}$ |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |

**Equations:**

$S = \overline{A}\,\overline{B}C_{in} + \overline{A}B\overline{C_{in}} + A\overline{B}\,\overline{C_{in}} + ABC_{in} = A \oplus B \oplus C_{in}$

@@page 424

$C_{out} = \overline{A}BC_{in} + A\overline{B}C_{in} + AB\overline{C_{in}} + ABC_{in} = AB + (A \oplus B)C_{in} = AB + AC_{in} + BC_{in}$

**Circuit:** a 3-input XOR gives S; three AND gates (AB, $AC_{in}$, $BC_{in}$) feed a 3-input OR gate that gives $C_{out}$.

### Full adder using two half adders

The first half adder adds X and Y (sum X ⊕ Y, carry XY). The second half adder adds that sum to Z (sum S = X ⊕ Y ⊕ Z, carry (X ⊕ Y)Z). An **OR gate** combines the two carries: C = XY + (X ⊕ Y)Z.

> **Remember:** full adder = 2 half adders + 1 OR gate.

## N-bit parallel adder

A full adder can add only two single-bit numbers and a carry. In practice we add numbers much longer than one bit. To add two n-bit numbers we use an **n-bit parallel adder**: several full adders in cascade, where the carry output of each full adder is connected to the carry input of the next.

### 4-bit parallel adder

$A_{0}$ and $B_{0}$ are the LSBs of the four-bit words A and B, so full adder 0 is the lowest stage and its $C_{in}$ is permanently 0. The other connections are the same as the n-bit parallel adder. The four-bit parallel adder is a very common logic circuit.

> **Extra:** this is a **ripple carry adder**: each stage waits for the carry from the previous one, so the delay grows with n. A **carry look-ahead adder** computes the carries in advance to remove this delay.

@@page 425

*4-bit parallel adder: four full adders (FA0 for $A_{0}B_{0}$ up to FA3 for $A_{3}B_{3}$); each $C_{o}$ goes to the next stage's $C_{in}$; outputs $S_{0}$…$S_{3}$, and the final carry comes out of FA3.*

## Multiplexer (MUX)

*[BB (AME)-2017]*

A multiplexer is a special combinational circuit with **n data inputs, one output and m select inputs, where $2^{m}$ = n**. It selects one of the n data inputs and routes it to the output. The selection is made by the select inputs: depending on the digital code applied to them, one of the n data sources is selected and sent to the single output Y. **E** is the **strobe or enable** input, useful for cascading. It is generally **active low**, which means the MUX works when E is low.

*Block diagram: data inputs $D_{0}$…$D_{n-1}$, enable E and select inputs $S_{0}$…$S_{m-1}$ go into an n : 1 multiplexer with one output Y.*

> **Also called:** a **data selector**; "many to one".

**Multiplexers come in multiple variations:**

- 2 : 1 multiplexer (1 select line)
- 4 : 1 multiplexer (2 select lines)
- 16 : 1 multiplexer (4 select lines)
- 32 : 1 multiplexer (5 select lines)

@@page 426

### 2-to-1 multiplexer

A 2-to-1 multiplexer has **two inputs D0 and D1, one select input S and one output Y**. Depending on the select signal, the output is connected to one of the inputs. Since there are only two inputs, there are only two ways to connect them to the output, so one select line is enough.

If the select line is **low**, the output is switched to **D0**; if it is **high**, the output is switched to **D1**.

*Block diagram: inputs D1 and D0, enable E on top, select S below, one output.*

So the output equals D0 when S = 0 and D1 when S = 1. From the truth table, the output is

$Y = D_0\overline{S} + D_1 S$

| S | Y |
|---|---|
| 0 | D0 |
| 1 | D1 |

> **Book note:** the book's truth table lists only four of the eight S, D1, D0 combinations. The short table above says the same thing completely.

**Circuit diagram:** D0 and $\overline{S}$ (through a NOT gate) go into one AND gate, D1 and S into another, and an OR gate combines them: $Y = D_0\overline{S} + D_1S$.

> **Extra:** a 4 : 1 MUX gives $Y = \overline{S_1}\,\overline{S_0}D_0 + \overline{S_1}S_0D_1 + S_1\overline{S_0}D_2 + S_1S_0D_3$. Any function of n variables can be built with a $2^{n-1}$ : 1 MUX by using n − 1 variables as select lines.

@@page 427

## Demultiplexer (DEMUX)

A demultiplexer does the **reverse of a multiplexer**: it receives **one input** and distributes it over several outputs. It has **one input, n outputs and m select inputs**. At any time only one output line is selected by the select lines, and the input is sent to that line. A demultiplexer is like a single-pole multi-way switch.

**Demultiplexers come in multiple variations:**

- 1 : 2 demultiplexer
- 1 : 4 demultiplexer
- 1 : 16 demultiplexer
- 1 : 32 demultiplexer

*Switch picture: the common input F goes to one of the data outputs A, B, C, D, chosen by the switch control lines a and b.*

| a | b | Data output selected |
|---|---|---|
| 0 | 0 | A |
| 0 | 1 | B |
| 1 | 0 | C |
| 1 | 1 | D |

### 1-to-4 demultiplexer

A 1-to-4 demultiplexer has **one input, four outputs and two control lines**. The input bit is data D, and the two select lines are A and B. D is sent to one of the four outputs Y0, Y1, Y2, Y3.

When AB = 01, only the second AND gate from the top is enabled and the others are disabled, so the data goes to Y1: if D is low, Y1 is low, and if D is high, Y1 is high. The value of Y1 depends on D.

If the control input changes to AB = 10, all gates are disabled except the third AND gate from the top, and D is sent to output Y2.

> **Book note:** the book writes the outputs as Y0, Y1, Y2 and **Y4**; the fourth output is Y3.

$Y_0 = \overline{A}\,\overline{B}D,\quad Y_1 = \overline{A}BD,\quad Y_2 = A\overline{B}D,\quad Y_3 = ABD$

@@page 428

> **Scan note:** this page of the PDF is badly damaged. The circuit, the truth table and the decoder paragraph below are rebuilt from the parts that can still be read.

**1-to-4 demultiplexer circuit:** four AND gates. Each gets the data D and one combination of A, B or their complements (from two NOT gates): $\overline{A}\,\overline{B}$ → Y0, $\overline{A}B$ → Y1, $A\overline{B}$ → Y2, $AB$ → Y3.

**Truth table of the 1-to-4 demultiplexer** (data input D):

| A | B | Y0 | Y1 | Y2 | Y3 |
|---|---|---|---|---|---|
| 0 | 0 | D | 0 | 0 | 0 |
| 0 | 1 | 0 | D | 0 | 0 |
| 1 | 0 | 0 | 0 | D | 0 |
| 1 | 1 | 0 | 0 | 0 | D |

## Decoder

A decoder is a combinational circuit that converts binary information from **n coded inputs to a maximum of $2^{n}$ different outputs**. The most commonly used decoders are **n-to-m decoders, where m ≤ $2^{n}$**. An n-to-m decoder has n inputs and m outputs and is also written as an n × m decoder. The figure on the next page shows a **3-to-8 line decoder**: three input variables are decoded into eight outputs, each output representing one combination of the three binary inputs.

> **Extra:** a decoder with an enable input works as a demultiplexer (the enable line becomes the data input). A decoder plus OR gates can build any function: each output is one **minterm**.

@@page 429

**3-to-8 decoder circuit:** inputs A2, A1, A0, three NOT gates and eight 4-input AND gates (each also gets the enable E). Output $D_{i}$ is 1 only for input combination i:

| A2 A1 A0 | 000 | 001 | 010 | 011 | 100 | 101 | 110 | 111 |
|---|---|---|---|---|---|---|---|---|
| Output that is 1 | D0 | D1 | D2 | D3 | D4 | D5 | D6 | D7 |

## Encoder

An encoder is a combinational circuit that does the **inverse of a decoder**. It has a maximum of **$2^{n}$ (or fewer) input lines and n output lines**. The output lines give the binary code of the active input. The book shows the block diagram of a **4 × 2 encoder** (four inputs, two outputs).

| Active input | Y1 | Y0 |
|---|---|---|
| D0 | 0 | 0 |
| D1 | 0 | 1 |
| D2 | 1 | 0 |
| D3 | 1 | 1 |

*(Y1 = D2 + D3, Y0 = D1 + D3.)* A **priority encoder** gives the code of the highest-numbered active input when several inputs are 1 at once.

## Register

- A register is a fast memory used to accept, store and transfer data and instructions that are being used immediately by the CPU.
- A register can be seen as a **group of flip-flops**, each storing one bit.
- A register with **n flip-flops** can store **n bits** of binary information.
- The flip-flops hold the binary information, and the gates control when and how information is transferred into the register.
- Different types of registers are available commercially. A simple register consists of only flip-flops with no external gates.
- Transferring new data into a register is called **loading** the register.

@@page 430

*4-bit register: four D flip-flops with a common clock CP; inputs I1–I4, outputs A1–A4.*

- The figure shows a register built from four D-type flip-flops and a common clock-pulse input.
- The clock pulse input CP enables all flip-flops, so the information at the four inputs is transferred into the four-bit register.

## Sequential circuit

A combinational circuit has no memory, so the previous input has no effect on the present state. A **sequential circuit has memory**, so its output depends on the present input **and the past** (previous input/output). These circuits use previous inputs, outputs, a clock and a memory element.

*Block diagram: input → combinational logic circuit → output, with a memory element (driven by the clock) feeding the state back into the combinational circuit.*

| Combinational circuit | Sequential circuit |
|---|---|
| Output depends only on present inputs | Output depends on present inputs and past state |
| No memory | Has memory (flip-flops) |
| No clock needed | Usually needs a clock |
| Adder, MUX, decoder, encoder | Flip-flop, register, counter |

## Flip-flop

A flip-flop is a sequential circuit that samples its inputs and changes its outputs **only at particular instants of time**, not continuously. A flip-flop is **edge-sensitive (edge-triggered)**, whereas a latch is **level-triggered**. A flip-flop stores one bit.

### S-R flip-flop

It is an S-R latch made of NAND gates with an extra **enable** input. It is also called a level-triggered SR flip-flop. The output changes only when the enable input E is active: the circuit works as an S-R latch when E = 1, and there is no change in the output when E = 0.

@@page 431

**Block diagram:** inputs S, E (from CLK) and R; outputs Q and $\overline{Q}$.

**Circuit diagram:** two input NAND gates (3 and 4) combine S with E and R with E; their outputs feed a cross-coupled pair of NAND gates (1 and 2) that give Q and $\overline{Q}$.

| E | S | R | $Q_{n+1}$ | $\overline{Q}_{n+1}$ | Comment |
|---|---|---|---|---|---|
| 1 | 0 | 0 | $Q_{n}$ | $\overline{Q}_n$ | No change |
| 1 | 0 | 1 | 0 | 1 | Reset |
| 1 | 1 | 0 | 1 | 0 | Set |
| 1 | 1 | 1 | x | x | Indeterminate (not allowed) |

### S-R flip-flop using NOR gates

Two cross-coupled NOR gates (S and R are **active high**):

| S | R | Q | $\overline{Q}$ |
|---|---|---|---|
| 0 | 0 | no change | |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | undefined | |

@@page 432

### S-R flip-flop using NAND gates

Two cross-coupled NAND gates. Here S and R are **active low** (a 0 on S sets, a 0 on R resets):

| S | R | Q | Q' | |
|---|---|---|---|---|
| 1 | 0 | 0 | 1 | reset |
| 1 | 1 | 0 | 1 | holds (after S = 1, R = 0) |
| 0 | 1 | 1 | 0 | set |
| 1 | 1 | 1 | 0 | holds (after S = 0, R = 1) |
| 0 | 0 | 1 | 1 | not allowed |

> **Remember:** NOR latch → S = R = 1 is forbidden; NAND latch → S = R = 0 is forbidden.

### J-K flip-flop (clocked)

The JK flip-flop removes the undefined state of SR: when J = K = 1 the output **toggles**. *Logic diagram: two 3-input AND gates (with J, K, CP and the fed-back outputs) drive a NOR-based SR latch. Graphical symbol: a box with J, CP (clock) and K inputs and Q, Q' outputs.*

**Transition table:**

| Q | J | K | Q(t+1) |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 0 |

Short form: JK = 00 → no change, 01 → reset (0), 10 → set (1), 11 → toggle ($\overline{Q}$). Characteristic equation: $Q(t+1) = J\overline{Q} + \overline{K}Q$.

> **Extra:** the other two flip-flops: **D flip-flop** Q(t+1) = D (used in registers); **T flip-flop** Q(t+1) = T ⊕ Q (toggles when T = 1, used in counters). If J = K = 1 and the clock pulse is long, the output keeps toggling: this is the **race-around condition**, removed by a **master–slave** JK flip-flop or edge triggering.

## Latch

There are two types of memory elements, based on the type of triggering:

1. Latches
2. Flip-flops

**Latches** work with an enable signal and are **level sensitive**. **Flip-flops** are **edge sensitive**. Below are the SR latch and the difference between a latch and a flip-flop.

@@page 433

**SR latch example:** two AND gates (R with E, S with E) drive two cross-coupled NOR gates that give Q(t) and Q'(t). *(The book labels the cross-coupled gates as OR gates; they need to be NOR gates.)*

### Difference between latch and flip-flop

| Point | Latch | Flip-flop |
|---|---|---|
| What is it? | A circuit element whose output changes based on the current input, previous input and previous output | Built from latches, with an extra clock signal |
| Types | SR latch, D latch, JK latch, T latch | SR, D, JK and T flip-flops |
| Built from | Logic gates | Latches plus a clock signal |
| Output changes | Whenever the input changes (continuous checking) | Only when the clock signal triggers (the clock edge) |
| Sensitive to | The input / enable level: data passes as long as enable is on | The clock edge: output does not change until the clock changes |
| How it works | Purely on the binary inputs | On the binary inputs and the clock signal |

### Difference between CISC and RISC

| CISC | RISC |
|---|---|
| Emphasis on hardware | Emphasis on software |
| Many clock cycles per instruction | One (few) clock cycle per instruction |
| Transistors used to store complex instructions | More transistors used for memory (registers) |
| LOAD and STORE are part of memory-to-memory instructions | LOAD and STORE are separate; operations are register to register |
| Multi-clock | Single-clock |

> **Book note:** the book writes "high cycles per second / low cycles per second"; the standard point is cycles **per instruction** (CPI): CISC needs many, RISC about one. Examples: CISC — Intel x86; RISC — ARM, MIPS.

## Counters

Digital counters consist of a number of flip-flops. Their function is to **count the number of clock pulses** arriving at their clock input.

@@page 434

**Counter classification:** counters are classified by their operating characteristics, including:

1. Counter triggering technique
2. Frequency division
3. Counter modulus
4. Asynchronous or synchronous

In a **synchronous counter** all flip-flops are clocked **at the same time**. In an **asynchronous counter** the flip-flops are not clocked together; each flip-flop is triggered by the previous flip-flop.

### Asynchronous counters (ripple counters)

Asynchronous counters do not have a common clock controlling all flip-flops. The clock goes to the first stage only, and each later stage takes its clock from the output of the stage before it.

> **Extra:** an n-flip-flop counter has up to $2^{n}$ states (mod-$2^{n}$), and each flip-flop divides the frequency by 2. A mod-N counter needs the smallest n with $2^{n}$ ≥ N (for example mod-10 needs 4 flip-flops). A ring counter with n flip-flops has n states; a Johnson (twisted-ring) counter has 2n states.

## Shift registers

A number of flip-flops connected so that data can be **shifted into and out of them** is called a shift register. There are four basic types:

1. Serial-in serial-out (SISO)
2. Serial-in parallel-out (SIPO)
3. Parallel-in serial-out (PISO)
4. Parallel-in parallel-out (PIPO)

> **Book note:** the book lists "parallel-in-serial-out" twice; the fourth type is **parallel-in parallel-out**.

## Model test

**1. The output of an AND gate with three inputs A, B and C is HIGH when ____.**
a) A = 1, B = 1, C = 0 · b) A = 0, B = 0, C = 0 · c) A = 1, B = 1, C = 1 · d) A = 1, B = 0, C = 1

**2. If a 3-input NOR gate has eight input possibilities, how many of them give a HIGH output?**
a) 1 · b) 2 · c) 7 · d) 8

**3. If a signal passing through a gate is inhibited by sending a LOW into one of the inputs, and the output is HIGH, the gate is a(n):**
a) AND · b) NAND · c) NOR · d) OR

**4. A device used to display one or more digital signals so that they can be compared with expected timing diagrams is a:**
a) DMM · b) spectrum analyzer · c) logic analyzer · d) frequency counter

**5. When used with an IC, what does the term QUAD indicate?**
a) 2 circuits · b) 4 circuits · c) 6 circuits · d) 8 circuits

**6. The output of an OR gate with three inputs A, B and C is LOW when ____.**
a) A = 0, B = 0, C = 0 · b) A = 0, B = 0, C = 1 · c) A = 0, B = 1, C = 1 · d) all of the above

**7. Which logical operation is represented by the + sign in Boolean algebra?**
a) inversion · b) AND · c) OR · d) complementation

@@page 435

**8. The output is LOW whenever one or more inputs are zero for a(n):**
a) OR gate · b) NOT gate · c) AND gate · d) NOR gate

**9. How many pins does the 4049 IC have?**
a) 14 · b) 16 · c) 18 · d) 20

**10. Which choice meets the minimum requirement to create specialized waveforms used in digital control and sequencing circuits?**
a) basic gates, a clock oscillator and a repetitive waveform generator
b) basic gates, a clock oscillator and a Johnson shift counter
c) basic gates, a clock oscillator and a DeMorgan pulse generator
d) basic gates, a clock oscillator, a repetitive waveform generator and a Johnson shift counter

**11. Find the odd one out:**
a) EBCDIC · b) GRAY · c) Hamming · d) ASCII

**12. Match List 1 with List 2:**

| | List 1 | | List 2 |
|---|---|---|---|
| a | Frequency division | 1 | ROM |
| b | Decoding | 2 | Multiplexer |
| c | Data selection | 3 | Demultiplexer |
| d | Code conversion | 4 | Counter |

a) a-3, b-4, c-2, d-1 · b) a-3, b-4, c-1, d-2 · c) a-4, b-3, c-1, d-2 · d) a-4, b-3, c-2, d-1

**13. A flip-flop is popularly known as a(n):**
a) astable multivibrator · b) bistable multivibrator · c) monostable multivibrator · d) none

**14. The Gray code for the number 8 is:**
a) 1100 · b) 1111 · c) 1000 · d) 1101

**15. A $2^{n}$-to-1 multiplexer is to be built using only 2-to-1 multiplexers. How many 2-to-1 multiplexers are needed?**
a) n · b) $2^{2n}$ · c) $2^{n-1}$ · d) $2^{n}$ − 1

### Model test answers

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| c | a | b | c | b | a | c | c | b | a | c | d | b | a | d |

> **Why:** Q2 — NOR is HIGH only for 000. Q11 — Hamming is an error-correcting code; the others are character/number codes. Q14 — 8 = 1000 in binary; Gray = 1 (1⊕0)(0⊕0)(0⊕0) = 1100. Q15 — a tree of 2-to-1 MUXes: $2^{n-1}$ + $2^{n-2}$ + … + 1 = $2^{n}$ − 1.
