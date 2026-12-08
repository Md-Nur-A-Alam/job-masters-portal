## Number systems: the bank-exam toolkit

Bases: binary (2), octal (8), decimal (10), hexadecimal (16). Expect 2-4 conversion or arithmetic questions in almost every IT paper.
(বাইনারি, অক্টাল, ডেসিমাল ও হেক্সাডেসিমালের রূপান্তর প্রায় প্রতি পরীক্ষায় আসে।)


![Binary place values](/bank/img/binary.svg)

## Conversions

| Decimal | Binary | Octal | Hex |
|---|---|---|---|
| 8 | 1000 | 10 | 8 |
| 10 | 1010 | 12 | A |
| 15 | 1111 | 17 | F |
| 16 | 10000 | 20 | 10 |
| 255 | 11111111 | 377 | FF |

- **Decimal to binary:** divide by 2 repeatedly, read remainders bottom-up. Fraction: multiply by 2, read carries top-down (0.5 = 0.1 in binary).
- **Binary to octal:** group bits in 3s from the right. **Binary to hex:** group in 4s. Example: 10111100 = 1011 1100 = BC.
- **To decimal:** sum of digit x base^position. (2F)16 = 2x16 + 15 = 47.

## Signed numbers

- **1's complement:** flip every bit. **2's complement:** flip, then add 1. Computers use 2's complement.
- n-bit 2's complement range: -2^(n-1) to 2^(n-1) - 1. For 8 bits: -128 to 127. For sign-magnitude / 1's complement 8-bit: -127 to 127 (two zeros).
- Subtracting by adding the 2's complement; a carry out of the top bit is discarded.

## Codes

| Code | Notes |
|---|---|
| BCD | Each decimal digit in 4 bits: 45 = 0100 0101 |
| Gray | Only one bit changes between consecutive values |
| ASCII | 7-bit (128 chars): '0' = 48, 'A' = 65, 'a' = 97 |
| Unicode | Covers all languages (UTF-8, UTF-16); Bangla is supported |
| EBCDIC | 8-bit IBM code |

Units: 1 nibble = 4 bits, 1 byte = 8 bits, 1 KB = 1024 bytes, 1 MB = 1024 KB.

## Boolean algebra

| Law | Form |
|---|---|
| Identity / null | A + 0 = A, A . 1 = A, A + 1 = 1, A . 0 = 0 |
| Idempotent | A + A = A, A . A = A |
| Complement | A + A' = 1, A . A' = 0 |
| Absorption | A + AB = A, A(A + B) = A |
| Redundancy | A + A'B = A + B |
| De Morgan | (A + B)' = A'B', (AB)' = A' + B' |

Bits needed for N values = ceil(log2 N). 100 values need 7 bits.
