# toc | Theory of Computation and Compiler | 3
>> topics:toc

@1 Automata and regular languages
! Basics of automata :: alphabet, string, language; Kleene closure; Chomsky hierarchy overview
? [w] Define alphabet, string and language with examples. What are Σ* and Σ⁺?
? [w] Explain the Chomsky hierarchy with the machine for each language class.
! DFA and NFA :: formal definitions; designing DFAs; NFA and ε-NFA; NFA to DFA (subset construction); DFA vs NFA
> learn:toc/dfa-nfa
? [m] Design a DFA over {0, 1} that accepts strings ending with 01.
? [m] Design a DFA that accepts binary numbers divisible by 3.
? [m] Convert a given NFA to an equivalent DFA using subset construction.
? [w] Differentiate DFA and NFA.
! Regular expressions :: operators; writing regular expressions; RE to NFA (Thompson); FA to RE; identities
> learn:toc/regular-expressions
? [m] Write a regular expression for strings over {a, b} containing at least two a's.
? [m] Write a regular expression for strings over {0, 1} that do not contain 11.
? [m] Convert the regular expression (a + b)*abb to an NFA.
+ DFA minimisation and pumping lemma :: equivalent states; table-filling method; pumping lemma for regular languages; closure properties
? [m] Minimise a given DFA.
? [m] Prove that L = {aⁿbⁿ | n ≥ 0} is not regular using the pumping lemma.
~ Mealy and Moore machines :: output functions; conversion
? [w] Differentiate Mealy and Moore machines.

@2 Context-free languages and Turing machines
! Context-free grammar :: definition; derivation (leftmost, rightmost); parse tree; ambiguity; removing ambiguity
> learn:toc/context-free-grammar
? [m] Write a CFG for L = {aⁿbⁿ | n ≥ 1} and for palindromes over {a, b}.
? [m] Show that E → E + E | E * E | id is ambiguous using the string id + id * id.
? [m] Give leftmost and rightmost derivations and the parse tree for a given string.
+ Normal forms :: simplification (useless, ε- and unit productions); Chomsky normal form; Greibach normal form
? [m] Convert a given grammar to Chomsky normal form.
+ Pushdown automata :: PDA definition; acceptance by final state and empty stack; designing a PDA; DPDA vs NPDA
> learn:toc/pda-turing-machine
? [m] Design a PDA for L = {aⁿbⁿ | n ≥ 1}.
? [w] Why is a stack needed to recognise context-free languages?
+ Turing machine and decidability :: TM definition; designing a simple TM; Church–Turing thesis; decidable vs undecidable; halting problem
? [w] Define a Turing machine. How is it more powerful than a PDA?
? [w] What is the halting problem and why is it undecidable?
? [m] Design a Turing machine that accepts {aⁿbⁿ | n ≥ 1}.

@3 Compiler design
! Phases of a compiler :: lexical, syntax, semantic analysis; intermediate code generation; optimisation; code generation; symbol table; error handler; front end vs back end; pass
> learn:toc/compiler-phases
? [w] Explain the phases of a compiler and show the output of each phase for position = initial + rate * 60.
? [w] Differentiate compiler, interpreter and assembler.
? [w] What is a symbol table? What information does it store?
? [w] Differentiate single-pass and multi-pass compilers.
! Lexical analysis :: tokens, lexemes, patterns; regular expressions for tokens; input buffering; lexical errors; LEX
? [w] Differentiate token, lexeme and pattern with examples.
? [m] Count the tokens in: printf("sum = %d", a + b);
? [w] Why is lexical analysis separated from syntax analysis?
! Parsing :: top-down (recursive descent, LL(1)); left recursion and left factoring; FIRST and FOLLOW; bottom-up (shift–reduce, LR(0), SLR, CLR, LALR); handle
> learn:toc/parsing
? [m] Compute FIRST and FOLLOW for E → TE', E' → +TE' | ε, T → FT', T' → *FT' | ε, F → (E) | id.
? [m] Remove left recursion from A → Aα | β and from a given grammar.
? [m] Construct the LL(1) parsing table for the grammar above.
? [w] Differentiate top-down and bottom-up parsing.
? [m] Show shift–reduce parsing steps for id + id * id.
+ Intermediate code and optimisation :: syntax tree, DAG; three-address code; quadruples, triples; basic blocks and flow graphs; constant folding, common subexpression elimination, dead code elimination, loop optimisation
> learn:toc/intermediate-code
? [m] Write three-address code, quadruples and triples for a = b * −c + b * −c.
? [w] Explain common code optimisation techniques with examples.
? [m] Construct the DAG for a given basic block.
~ Code generation and runtime :: target code issues; register allocation; activation record; static vs dynamic allocation; linker and loader
? [w] What is an activation record?
? [w] What are the issues in the design of a code generator?
