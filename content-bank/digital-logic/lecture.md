## Digital logic in brief

Gates, universal gates, adders, multiplexers and flip-flops appear in IT exams almost every year.
(গেট, ইউনিভার্সাল গেট, অ্যাডার, মাল্টিপ্লেক্সার ও ফ্লিপ-ফ্লপ প্রায়ই আসে।)

## Logic gates

| Gate | Output is 1 when | Expression |
|---|---|---|
| AND | all inputs 1 | A.B |
| OR | any input 1 | A+B |
| NOT | input is 0 | A' |
| NAND | not all inputs 1 | (A.B)' |
| NOR | all inputs 0 | (A+B)' |
| XOR | inputs differ | A xor B |
| XNOR | inputs are equal | (A xor B)' |

**NAND and NOR are universal gates**: any circuit can be built from either one alone.

## Combinational circuits

- **Half adder:** Sum = A xor B, Carry = A.B (2 inputs). **Full adder:** adds A, B and carry-in; Sum = A xor B xor Cin.
- **Multiplexer (MUX):** 2^n inputs, n select lines, 1 output (data selector). **Demultiplexer:** the reverse.
- **Decoder:** n inputs to up to 2^n outputs (3-to-8). **Encoder:** 2^n inputs to n outputs.
- **Comparator** compares two numbers. **K-map** simplifies Boolean expressions (cells in Gray-code order).

## Sequential circuits

Outputs depend on the present input and the past state (memory). A **flip-flop** stores 1 bit.

| Flip-flop | Behaviour |
|---|---|
| SR | S=1 sets, R=1 resets, S=R=1 invalid |
| D | Q follows D on the clock edge (delay) |
| JK | J=K=0 hold, J=1,K=0 set, J=0,K=1 reset, J=K=1 toggle |
| T | T=1 toggles, T=0 holds |

- **Latch** is level-triggered; a flip-flop is edge-triggered. JK with J=K=1 may suffer **race-around** (fixed by master-slave).
- **Register** = group of flip-flops. **Counter**: n flip-flops count up to 2^n states (mod-2^n). Ripple (asynchronous) vs synchronous counters.
- A flip-flop divides the clock frequency by 2; n flip-flops divide it by 2^n.
