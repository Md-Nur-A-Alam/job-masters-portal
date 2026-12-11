# dsa | Data Structures and Algorithms | 4
>> topics:ds
>> topics:algo
>> bank:dsa

@1 Complexity and linear data structures
! Complexity and asymptotic notation :: time vs space complexity; best, average, worst case; Big-O, Ω, Θ; growth-rate order; complexity of loops
> learn:ds/complexity-asymptotic-notation
? [w] Define Big-O, Big-Omega and Big-Theta with graphs.
? [m] Find the time complexity of nested loops: for i = 1..n, for j = i..n; and for i = 1; i < n; i = i * 2.
? [q] Arrange in increasing order: n log n, n^2, 2^n, log n, n, n!.
! Recurrences and the master theorem :: substitution, recursion tree, master theorem cases
> learn:algo/recurrences
? [m] Solve T(n) = 2T(n/2) + n using the master theorem. (Θ(n log n))
? [m] Solve T(n) = T(n − 1) + n. (Θ(n²))
? [m] Solve T(n) = 3T(n/4) + n log n.
! Arrays and linked lists :: array operations and complexity; singly, doubly and circular linked lists; insertion, deletion, reversal; array vs linked list
> learn:ds/arrays-sparse-arrays
> learn:ds/linked-lists
? [w] Differentiate array and linked list.
? [c] Write an algorithm to reverse a singly linked list.
? [c] Insert a node after a given node and delete a node with a given key in a doubly linked list.
? [w] How do you detect a loop in a linked list (Floyd's cycle detection)?
! Stack and its applications :: push, pop, overflow, underflow; array and linked implementation; infix to postfix/prefix; postfix evaluation; balanced parentheses; recursion
> learn:ds/stack
? [m] Convert A + B * (C − D) / E ^ F to postfix and prefix using a stack.
? [m] Evaluate the postfix expression 6 2 3 + − 3 8 2 / + * 2 ^ 3 +.
? [c] Check balanced parentheses in an expression using a stack.
! Queue, circular queue, deque and priority queue :: enqueue/dequeue; problem with linear queue; circular queue conditions; deque; priority queue
> learn:ds/queue
? [w] Why is a circular queue better than a linear queue? Give the full and empty conditions.
? [c] Implement a queue using two stacks.
? [w] Differentiate stack and queue with real-life examples.

@2 Trees, heaps and hashing
! Binary trees and traversals :: terminology; properties (max nodes 2^h − 1); full, complete, perfect trees; preorder, inorder, postorder, level order; build tree from traversals
> learn:ds/trees-traversal
? [m] Construct the binary tree from inorder D B E A F C and preorder A B D E C F, then give its postorder.
? [m] What is the maximum number of nodes in a binary tree of height h? Minimum height for n nodes?
? [c] Write recursive inorder traversal.
! Binary search tree and AVL tree :: BST insert, delete (three cases), search; complexity; skewed tree; AVL balance factor and rotations (LL, RR, LR, RL)
> learn:ds/binary-search-tree
? [m] Insert 50, 30, 70, 20, 40, 60, 80 into a BST, then delete 50. Show the tree.
? [m] Insert 10, 20, 30, 25, 28, 27 into an AVL tree showing each rotation.
? [w] Why do we need balanced trees?
! Heap and heap sort :: max/min heap; heapify; build heap O(n); insert and delete; heap sort; priority queue
> learn:ds/heap-heap-sort
? [m] Build a max heap from 4, 10, 3, 5, 1 and show heap sort steps.
? [w] What is the time complexity of building a heap and of heap sort?
! Hashing :: hash function; collisions; chaining; open addressing (linear, quadratic probing, double hashing); load factor
> learn:ds/hashing
? [m] Insert 23, 43, 13, 27 into a table of size 10 with h(k) = k mod 10 using linear probing and chaining.
? [w] Compare chaining and open addressing.
+ B-tree, B+ tree, trie and graph representation :: B-tree properties; B+ tree; trie; adjacency matrix vs list
> learn:ds/graph-representation
? [w] Differentiate B-tree and B+ tree.
? [w] Compare adjacency matrix and adjacency list representation of a graph.

@3 Searching, sorting and design techniques
! Searching :: linear search; binary search (iterative and recursive); complexity; interpolation search
> learn:ds/searching
? [m] Trace binary search for 47 in 5, 12, 18, 23, 35, 47, 58, 71.
? [w] Differentiate linear and binary search.
! Sorting algorithms :: bubble, selection, insertion, merge, quick, heap, counting, radix; best/average/worst complexity; stability; in-place
> learn:ds/elementary-sorting
> learn:algo/sorting-lower-bound-linear-sorts
? [m] Sort 38, 27, 43, 3, 9, 82, 10 with merge sort and quick sort showing each step.
? [w] Make a table of all common sorting algorithms with best, average, worst complexity, stability and in-place.
? [w] Why is quick sort's worst case O(n²)? How can it be avoided?
? [w] Why can comparison sorts not do better than O(n log n)?
! Divide and conquer :: method; merge sort, quick sort, binary search, Strassen; max-min problem
> learn:algo/divide-conquer
? [w] Explain the divide-and-conquer approach with merge sort.
? [m] Write the recurrence of merge sort and solve it.
! Greedy algorithms :: greedy choice and optimal substructure; activity selection; fractional knapsack; Huffman coding; job sequencing
> learn:algo/greedy-algorithms
? [m] Solve fractional knapsack: capacity 50, items (value, weight) = (60, 10), (100, 20), (120, 30).
? [m] Build Huffman codes for a: 5, b: 9, c: 12, d: 13, e: 16, f: 45 and find the total bits.
? [w] Why does greedy fail for 0/1 knapsack?
! Dynamic programming :: overlapping subproblems; memoisation vs tabulation; 0/1 knapsack; LCS; matrix-chain multiplication; coin change; Fibonacci
> learn:algo/dynamic-programming
? [m] Find the LCS of ABCBDAB and BDCABA with the DP table.
? [m] Solve 0/1 knapsack with capacity 5 and items (weight, value) = (2, 3), (3, 4), (4, 5), (5, 6).
? [w] Differentiate dynamic programming and greedy method.
? [w] Differentiate dynamic programming and divide and conquer.

@4 Graph algorithms and complexity classes
! Graph traversal :: BFS and DFS algorithms and complexity; applications; topological sort; connected components; cycle detection
> learn:algo/graph-traversal
? [m] Give the BFS and DFS order of a given graph from vertex A.
? [m] Find a topological order of a given DAG.
? [w] Differentiate BFS and DFS.
! Minimum spanning tree :: Kruskal and Prim; complexity; cut property
> learn:algo/minimum-spanning-tree
? [m] Find the MST of a given weighted graph using Kruskal's and Prim's algorithms.
? [w] Compare Kruskal's and Prim's algorithms.
! Shortest paths :: Dijkstra; Bellman–Ford (negative edges, negative cycles); Floyd–Warshall
> learn:algo/shortest-paths
? [m] Find the shortest paths from source S using Dijkstra's algorithm for a given graph.
? [w] Why does Dijkstra fail with negative edges? How does Bellman–Ford handle them?
? [w] What does Floyd–Warshall compute and what is its complexity?
+ P, NP, NP-complete and NP-hard :: decision problems; polynomial reduction; examples (SAT, TSP, vertex cover)
> learn:algo/p-np-np-complete-np-hard
? [w] Differentiate P, NP, NP-complete and NP-hard with a diagram.
? [w] Why is the travelling salesman problem considered hard?
+ Backtracking and branch and bound :: N-Queens; subset sum; graph colouring; branch and bound for TSP/knapsack
> learn:algo/backtracking-branch-and-bound
? [m] Solve 4-Queens using backtracking and show the state-space tree.
? [w] Differentiate backtracking and branch and bound.
~ String matching and max flow :: naive, KMP (prefix function), Rabin–Karp; Ford–Fulkerson
> learn:ds/string-pattern-matching
> learn:algo/max-flow
? [m] Compute the KMP prefix (failure) function for the pattern ababaca.
? [w] Explain the Ford–Fulkerson method.
