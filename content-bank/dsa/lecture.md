## Data structures & algorithms

Bank IT papers ask the **definitions, complexities and traces** of stacks, queues, trees, sorting and searching.
(স্ট্যাক, কিউ, ট্রি, সর্টিং ও সার্চিং-এর সংজ্ঞা, জটিলতা এবং ট্রেস প্রশ্ন আসে।)


![Animated stack](/bank/img/stack.svg)

## Linear structures

| Structure | Rule | Operations |
|---|---|---|
| Stack | **LIFO** (last in, first out) | push, pop, peek |
| Queue | **FIFO** | enqueue, dequeue |
| Deque | Insert/delete at both ends | |
| Linked list | Nodes with pointers | insert O(1) at known position, search O(n) |
| Array | Contiguous memory | access O(1), insert/delete O(n) |

- Stack uses: function calls, undo, **expression evaluation, infix to postfix**, bracket matching.
- Queue uses: CPU scheduling, printer spooling, BFS.
- A circular queue reuses freed space.

## Trees and graphs

- **Binary tree**: each node has at most 2 children. Full tree of height h has `2^(h+1) - 1` nodes.
- **BST**: left < root < right; inorder traversal gives **sorted** order.
- Traversals: **Preorder** (root, left, right), **Inorder** (left, root, right), **Postorder** (left, right, root).
- **Heap**: complete binary tree; max-heap root is largest. **AVL**: height-balanced BST.
- Graph: vertices and edges. **BFS** uses a queue; **DFS** uses a stack/recursion.
- A tree with n nodes has **n - 1** edges.

## Sorting and searching

| Algorithm | Best | Average | Worst |
|---|---|---|---|
| Bubble / Selection / Insertion | O(n) / O(n^2) / O(n) | O(n^2) | O(n^2) |
| Merge sort | O(n log n) | O(n log n) | O(n log n) |
| Quick sort | O(n log n) | O(n log n) | **O(n^2)** |
| Heap sort | O(n log n) | O(n log n) | O(n log n) |
| Linear search | O(1) | O(n) | O(n) |
| **Binary search** (sorted data) | O(1) | O(log n) | O(log n) |

- Merge sort needs extra O(n) memory; quick sort is in place.
- Hashing gives O(1) average lookup; collisions are solved by chaining or open addressing.

## Big-O order

O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)

## Exam tips

1. Trace push/pop sequences with a small table.
2. Remember which sorts are O(n log n) in the worst case: merge and heap.
3. Binary search needs **sorted** data.
