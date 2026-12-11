# dbms | Database Management System | 4
>> topics:dbms
>> bank:dbms-sql
>> url:/materials?open=dbms%2FRelational-Algebra.pdf | Relational Algebra PDF (Labid Bhai)

@1 Foundations and ER model
! DBMS overview :: data vs information; file system vs DBMS; advantages of DBMS; DBA roles; database users; DBMS architecture (1-, 2-, 3-tier)
> learn:dbms/dbms-overview
? [w] What is a DBMS? What are the disadvantages of a file-processing system that a DBMS solves?
? [w] Explain 2-tier and 3-tier database architecture with diagrams.
? [w] What are the responsibilities of a Database Administrator (DBA)?
? [v] Name five popular DBMS software and say which are open source.
! Data abstraction, schema and data independence :: physical, logical, view levels; schema vs instance; logical vs physical data independence; DDL, DML, DCL
? [w] Explain the three levels of data abstraction (three-schema architecture).
? [w] Differentiate schema and instance.
? [w] Differentiate logical and physical data independence. Which is harder to achieve and why?
! ER model and ER diagram :: entity, entity set, attribute types (simple, composite, multivalued, derived, key); relationship, degree, cardinality (1:1, 1:N, M:N); participation (total/partial); weak entity
> learn:dbms/er-model
? [w] Draw an ER diagram for a university (student, course, teacher, department) showing cardinality and participation.
? [w] What is a weak entity set? How is it represented and identified?
? [w] Explain the attribute types with ER notation.
? [w] Draw an ER diagram for a library management or hospital management system.
+ Extended ER and ER-to-relational mapping :: specialization, generalization, aggregation; mapping entities, relationships, multivalued attributes to tables
? [w] Differentiate specialization and generalization with an example.
? [w] Convert a given ER diagram (with an M:N relationship and a multivalued attribute) into relational tables.
? [w] What is aggregation in the ER model?
! Keys and integrity constraints :: super key, candidate key, primary key, alternate key, foreign key, composite key; entity integrity, referential integrity, domain constraint
> learn:dbms/integrity-constraints-keys
? [w] Differentiate super key, candidate key and primary key with an example table.
? [w] What is a foreign key? Explain referential integrity with ON DELETE CASCADE.
? [m] A relation R(A, B, C, D) has candidate key A. How many super keys does it have? (2^3 = 8)
? [v] Can a primary key be NULL? Can a foreign key be NULL?

@2 Relational algebra and SQL
! Relational algebra :: select σ, project π, union, set difference, Cartesian product, rename ρ; join (natural, theta, equi, outer); intersection; division
> learn:dbms/relational-algebra
> url:/materials?open=dbms%2FRelational-Algebra.pdf | Relational Algebra PDF
? [m] Write relational-algebra expressions on Employee(eid, name, salary, did) and Dept(did, dname): names of employees of the 'CSE' department earning more than 50,000.
? [w] Differentiate natural join, theta join and equi join.
? [w] Explain left, right and full outer join with a small example.
? [m] Write a query using the division operator: students who took all courses offered by the CSE department.
~ Relational calculus :: tuple relational calculus; domain relational calculus; safety of expressions
? [w] Differentiate relational algebra and relational calculus (procedural vs non-procedural).
! SQL basics: DDL, DML, DCL, TCL and constraints :: CREATE, ALTER, DROP, TRUNCATE; INSERT, UPDATE, DELETE; GRANT, REVOKE; COMMIT, ROLLBACK, SAVEPOINT; NOT NULL, UNIQUE, CHECK, DEFAULT, PRIMARY KEY, FOREIGN KEY
> learn:dbms/sql
? [w] Differentiate DELETE, TRUNCATE and DROP.
? [c] Write SQL to create Student(id, name, dept, cgpa) with suitable constraints (CGPA between 0 and 4).
? [w] Differentiate DDL, DML, DCL and TCL with two commands each.
? [v] Differentiate CHAR and VARCHAR.
! SQL queries: joins, aggregate, GROUP BY and subqueries :: WHERE, LIKE, IN, BETWEEN; ORDER BY; aggregate functions; GROUP BY vs HAVING; joins; nested and correlated subqueries; set operations
? [c] Find the second highest salary from Employee.
? [c] Show the department-wise average salary for departments with more than 5 employees.
? [c] List employees who earn more than the average salary of their own department (correlated subquery).
? [w] Differentiate WHERE and HAVING.
? [c] Find students whose name starts with 'A' and ends with 'n'.
? [c] Write a query using INNER JOIN and LEFT JOIN between Student and Enrollment, and explain the difference in output.
+ Views, indexes, triggers and stored procedures :: view vs table; updatable views; trigger events; procedure vs function
? [w] What is a view? What are its advantages?
? [w] What is a trigger? Write a trigger that logs every salary update.
? [w] Differentiate stored procedure and function.

@3 Design theory and indexing
! Functional dependency and closure :: FD definition; trivial/non-trivial; Armstrong's axioms; attribute closure; finding candidate keys; canonical (minimal) cover
> learn:dbms/functional-dependencies-normalisation
? [m] R(A, B, C, D, E) with F = {A→B, B→C, C→D, D→E}. Find A+ and all candidate keys.
? [m] R(A, B, C, D) with F = {AB→C, C→D, D→A}. Find all candidate keys.
? [w] State Armstrong's axioms and derive the union and decomposition rules.
? [m] Find the minimal cover of F = {A→BC, B→C, A→B, AB→C}.
! Normalisation: 1NF, 2NF, 3NF, BCNF :: insertion, deletion and update anomalies; partial and transitive dependency; decomposition examples
? [w] Why do we normalise? Explain the three anomalies with an example.
? [m] Given a relation and its FDs, find its highest normal form and decompose it into BCNF.
? [w] Differentiate 3NF and BCNF. Is every BCNF relation in 3NF?
? [w] Define 1NF, 2NF and 3NF with one example each.
+ Lossless join, dependency preservation, 4NF and 5NF :: lossless test; dependency preserving; multivalued dependency; join dependency
? [m] Check whether the decomposition of R(A, B, C) into R1(A, B) and R2(B, C) is lossless for F = {B→C}.
? [w] What is a multivalued dependency? Define 4NF.
+ Indexing and hashing :: primary, secondary, clustering index; dense vs sparse; B-tree vs B+ tree; static vs dynamic hashing
> learn:dbms/indexing-hashing
? [w] Differentiate dense and sparse index.
? [w] Why are B+ trees preferred over B-trees for database indexes?
? [m] Insert keys into a B+ tree of order 3 and show the final tree.

@4 Transactions, concurrency and recovery
! Transactions and ACID :: transaction; ACID properties; transaction states; schedules (serial, concurrent)
> learn:dbms/transactions
? [w] What is a transaction? Explain the ACID properties with a bank transfer example.
? [w] Draw the transaction state diagram.
? [w] Why do we allow concurrent execution of transactions?
! Serializability :: conflict vs view serializability; precedence graph; recoverable and cascadeless schedules
? [m] Test the given schedule for conflict serializability using a precedence graph.
? [w] Differentiate conflict serializability and view serializability.
? [w] What is a cascading rollback? How does a cascadeless schedule avoid it?
! Concurrency control :: lost update, dirty read, unrepeatable read; shared and exclusive locks; two-phase locking (basic, strict, rigorous); timestamp ordering; deadlock in databases
> learn:dbms/concurrency-control
? [w] Explain the problems of concurrent execution: lost update, dirty read, incorrect summary.
? [w] What is two-phase locking? Does it prevent deadlock?
? [w] Explain timestamp-based concurrency control.
+ Recovery :: failure types; log-based recovery (deferred, immediate); checkpoints; shadow paging; undo/redo
> learn:dbms/recovery
? [w] Explain log-based recovery with deferred and immediate update.
? [w] What is a checkpoint and why is it needed?
~ Storage, RAID and modern databases :: RAID levels; SQL vs NoSQL; distributed database; data warehouse vs data mining; big data basics
> learn:dbms/storage-raid
? [w] Differentiate SQL and NoSQL databases. Give two NoSQL types with examples.
? [w] What is a data warehouse? How is it different from an operational database?
