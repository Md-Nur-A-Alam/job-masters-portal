## Programming fundamentals for bank/govt ICT exams

Questions are mostly **C, C++, Java, Python basics, OOP concepts and output tracing**.
(সি, সি++, জাভা, পাইথনের মৌলিক বিষয়, OOP ধারণা ও আউটপুট বের করা: এগুলোই বেশি আসে।)

## Language levels and translators

| Term | Meaning |
|---|---|
| Machine language | Binary, directly run by CPU |
| Assembly | Mnemonics (MOV, ADD); translated by an **assembler** |
| High-level | C, Java, Python; translated by a **compiler** or **interpreter** |

- **Compiler**: translates the whole program, reports all errors after, gives an executable (C, C++).
- **Interpreter**: translates and runs line by line (Python, JavaScript, PHP).
- Java compiles to **bytecode**, which the **JVM** runs.
- **Linker** joins object files; **loader** puts the program into memory.

## C essentials

- Data sizes (typical): `char` 1 byte, `int` 4, `float` 4, `double` 8.
- `=` assigns, `==` compares. `i++` uses then increments; `++i` increments then uses.
- Integer division truncates: `7/2 = 3`, `7%2 = 1`.
- Arrays start at **index 0**; `a[i]` equals `*(a+i)`. A string ends with `'\0'`.
- Passing an array to a function passes the **base address**.
- `malloc`, `calloc`, `free` are in `stdlib.h`; `printf`, `scanf` in `stdio.h`; `strlen` in `string.h`.
- `const` variables cannot be modified; `static` keeps value between calls; `break` leaves a loop, `continue` skips to next iteration.
- Pointer: `int *p = &x;` `*p` gives the value, `p` the address.
- Recursion needs a **base case**; each call uses the stack.

## OOP concepts

- **Encapsulation** (data hiding in a class), **Inheritance** (reuse), **Polymorphism** (many forms), **Abstraction**.
- **Overloading**: same name, different parameters (compile time). **Overriding**: subclass redefines a parent method (run time).
- **Constructor** has the class name and no return type; **destructor** in C++ is `~ClassName()`.
- Java has no multiple inheritance of classes (interfaces instead); `final` stops overriding; `static` belongs to the class.
- Access: `public`, `private`, `protected`.

## Python quick facts

- Indentation defines blocks; types are dynamic; lists `[]` are mutable, tuples `()` are not, dicts `{k:v}`.
- `//` floor division, `**` power, `len()`, `range(n)` gives 0..n-1.

## Exam tips

1. Trace code by hand with a small table of variable values.
2. Watch for `=` vs `==` and missing semicolons.
3. Know the difference between compile-time errors and run-time errors.
