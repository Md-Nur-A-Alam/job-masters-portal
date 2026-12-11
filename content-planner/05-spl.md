# spl | Structured Programming Language (C) | 3
>> topics:spl
>> bank:programming

@1 Basics, operators and control flow
! Language levels and translators :: machine, assembly, high-level languages; why C is mid-level; compiler vs interpreter vs assembler; linker and loader; .c → .i → .obj → .exe
> learn:spl/language-levels
> learn:spl/translators
> learn:spl/executable-object-application-files
? [w] Differentiate compiler and interpreter (at least five points).
? [w] What do the preprocessor, compiler, assembler, linker and loader do when a C program is built and run?
? [w] Why is C called a middle-level language?
? [w] Differentiate source file, object file and executable file.
! Data types, format specifiers and identifiers :: basic types and sizes; signed vs unsigned; format specifiers; keywords; identifier naming rules; constants and literals
> learn:spl/data-types-sizes-format-specifiers
> learn:spl/identifiers-variable-declaration-rules
> learn:spl/primitive-vs-non-primitive-data-types
? [w] List the basic data types of C with their size and range on a 32-bit compiler.
? [q] Which identifiers are valid: _total, 2sum, int, sum_2, my-var? (_total, sum_2)
? [c] What is printed by: unsigned char c = 300; printf("%d", c); ? (44)
? [w] Differentiate primitive and non-primitive (derived) data types.
! Variables, scope and storage classes :: local vs global; auto, static, extern, register; lifetime and scope; const and volatile
? [w] Explain the four storage classes of C with scope, lifetime and default value.
? [c] Trace a function that uses a static local counter and is called three times.
? [w] Differentiate global variable and static global variable.
! Operators, precedence and type casting :: arithmetic, relational, logical, bitwise, assignment, conditional, comma, sizeof; precedence and associativity; ++x vs x++; implicit and explicit conversion; integer division
> learn:spl/operators-expressions
> learn:spl/type-casting-conversion
? [c] int a = 5, b; b = a++ + ++a; printf("%d %d", a, b); explain the output and why it is undefined behaviour.
? [c] What is printed by printf("%f", 5 / 2 * 2.0)? Explain integer division and type promotion. (4.000000)
? [c] Swap two numbers without a third variable using XOR and using arithmetic.
? [w] Differentiate & and &&, and | and ||. What is short-circuit evaluation?
? [c] Output of: printf("%d", 10 >> 1 << 2); ?
! Control structures and loops :: if, else-if ladder, nested if, switch (fall-through), break, continue, goto; while vs do-while vs for; nested loops; patterns
> learn:spl/control-structures
> learn:spl/loops
? [w] Differentiate while and do-while loop with an example.
? [w] Differentiate break and continue.
? [c] Print a pyramid pattern of stars for n rows.
? [c] Write a program to check whether a year is a leap year.
? [c] What happens if break is omitted in a switch case? Show the output of an example.

@2 Arrays, strings, functions and pointers
! Arrays :: 1-D and 2-D arrays; initialisation; memory layout (row-major); matrix addition, multiplication, transpose; out-of-bounds access
> learn:spl/arrays
? [c] Write a program to multiply two matrices.
? [c] Find the largest and second largest element of an array.
? [m] For int a[10][20] with base address 1000 and 4-byte int, find the address of a[3][5] (row-major). (1260)
! Strings and string functions :: char arrays and '\0'; gets/fgets, puts; strlen, strcpy, strcat, strcmp, strrev; writing them manually
> learn:spl/strings-predefined-string-functions
? [c] Write your own strlen and strcpy without library functions.
? [c] Check whether a string is a palindrome.
? [c] Count vowels, consonants, digits and spaces in a string.
? [w] Why is gets() dangerous? What should be used instead?
! Functions and recursion :: declaration, definition, call; call by value vs call by reference; types of functions; recursion; base case; stack frames; recursion vs iteration
> learn:spl/functions
> learn:spl/recursion
? [w] Differentiate call by value and call by reference with a swap example.
? [c] Write recursive functions for factorial, Fibonacci, GCD and power.
? [w] Differentiate recursion and iteration. What is stack overflow?
? [c] Trace the output of a given recursive function.
! Pointers :: declaration, address-of and dereference; pointer arithmetic; pointer and array; pointer to pointer; NULL, void, wild and dangling pointers; function pointers
> learn:spl/pointers
? [c] int a[] = {10, 20, 30}; int *p = a; printf("%d %d", *(p + 1), *p + 1); output?
? [w] Differentiate NULL pointer, void pointer, wild pointer and dangling pointer.
? [w] Differentiate an array of pointers and a pointer to an array.
? [c] Write a function that swaps two integers using pointers.
! Structure and union :: struct declaration and access; nested struct; array of struct; pointer to struct (->); union; memory size and padding; enum and typedef
> learn:spl/struct-vs-union
? [w] Differentiate structure and union. Show the memory size of each for the same members.
? [c] Store records of n students in an array of structures and print the topper.
? [w] What are typedef and enum used for?

@3 Memory, files and classic problems
! Dynamic memory allocation :: malloc, calloc, realloc, free; heap vs stack; memory leak
> learn:spl/dynamic-memory-allocation
? [w] Differentiate malloc and calloc.
? [c] Create a dynamic array of n integers, read values and find their sum.
? [w] What is a memory leak? How do you avoid it?
+ File handling :: fopen modes; fprintf/fscanf, fgetc/fputc, fread/fwrite; text vs binary files; fseek/ftell
> learn:spl/file-handling-in-c
? [c] Write a program to copy the content of one file to another.
? [w] Explain the file opening modes r, w, a, r+, w+, a+.
+ Preprocessor and macros :: #define, #include, conditional compilation; macro vs function; header files; command-line arguments
> learn:spl/macros-preprocessor
? [w] Differentiate macro and function.
? [c] What is printed by #define SQ(x) x*x then printf("%d", SQ(2+3)); ? (11)
? [w] What are argc and argv?
! Classic C programs :: prime check, prime in range, Fibonacci series, factorial, reverse a number, palindrome number, Armstrong number, GCD/LCM, decimal to binary, sum of digits
> learn:spl/classic-c-problems
? [c] Print all prime numbers between 1 and n.
? [c] Check whether a number is an Armstrong number.
? [c] Convert a decimal number to binary.
? [c] Reverse a number and check whether it is a palindrome.
? [c] Find the GCD and LCM of two numbers.
! Sorting and searching in C :: bubble sort with algorithm and pseudocode; selection and insertion sort; linear and binary search
> learn:spl/bubble-sort-with-algorithm-pseudocode
? [c] Write bubble sort in C and show each pass for 5 3 8 4 2.
? [c] Write binary search in C. What condition must the array satisfy?
~ Computer system and program development :: block diagram of a computer; algorithm and flowchart; program development steps; structured vs unstructured programming
> learn:spl/computer-system-figure
? [w] Draw the block diagram of a computer and explain each unit.
? [w] Draw a flowchart to find the largest of three numbers.
? [w] What is structured programming? What are its advantages?
