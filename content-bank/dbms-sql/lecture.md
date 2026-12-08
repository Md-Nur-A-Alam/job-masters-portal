## Database essentials for bank IT exams

A **DBMS** stores, organises and secures data. Banks run on relational databases (Oracle, SQL Server, PostgreSQL), so SQL, keys and normalization are examined every year.
(ব্যাংকের কোর সিস্টেম রিলেশনাল ডেটাবেজের ওপর চলে, তাই SQL, কী ও নরমালাইজেশন প্রতি বছর আসে।)

## Keys

| Key | Meaning |
|---|---|
| Super key | Any set of attributes that identifies a row uniquely |
| Candidate key | A minimal super key |
| Primary key | The chosen candidate key (unique, not NULL) |
| Foreign key | An attribute that refers to a primary key of another table |
| Composite key | A key made of two or more attributes |

## Normalization

| Form | Rule |
|---|---|
| 1NF | Atomic values, no repeating groups |
| 2NF | 1NF + no partial dependency on part of a composite key |
| 3NF | 2NF + no transitive dependency |
| BCNF | Every determinant is a candidate key |
| 4NF | No multivalued dependency |

Goal: remove redundancy and update/insert/delete anomalies. **Denormalization** adds redundancy back for speed.

## SQL command groups

| Group | Commands |
|---|---|
| DDL (structure) | CREATE, ALTER, DROP, TRUNCATE, RENAME |
| DML (data) | INSERT, UPDATE, DELETE |
| DQL | SELECT |
| DCL (rights) | GRANT, REVOKE |
| TCL (transactions) | COMMIT, ROLLBACK, SAVEPOINT |

```sql
SELECT dept, COUNT(*) AS n, AVG(salary)
FROM employee
WHERE salary > 20000
GROUP BY dept
HAVING COUNT(*) > 5
ORDER BY n DESC;
```

Order of clauses: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY. **WHERE filters rows before grouping; HAVING filters groups.**

**Joins**: INNER (matching rows), LEFT/RIGHT OUTER (all rows of one side), FULL OUTER (all rows of both), CROSS (cartesian product), SELF.

**Aggregate functions**: COUNT, SUM, AVG, MIN, MAX. `COUNT(*)` counts rows; `COUNT(col)` skips NULLs.

**DELETE vs TRUNCATE vs DROP**: DELETE removes chosen rows (can ROLLBACK, fires triggers); TRUNCATE removes all rows fast (DDL); DROP removes the whole table.

## Transactions and ACID

- **A**tomicity: all or nothing. **C**onsistency: valid state to valid state. **I**solation: concurrent transactions do not interfere. **D**urability: committed data survives a crash.
- A bank transfer (debit one account, credit another) must be one atomic transaction.
- Isolation problems: dirty read, non-repeatable read, phantom read. **Deadlock** happens when transactions wait for each other's locks.

## ER model and other concepts

- Entity, attribute, relationship; cardinality 1:1, 1:N, M:N (an M:N needs a junction table).
- **Index** speeds reads (B-tree) but slows writes. **View** is a stored query. **Trigger** runs automatically on events. **Stored procedure** is reusable server-side code.
- **NoSQL** types: key-value (Redis), document (MongoDB), column (Cassandra), graph (Neo4j). CAP theorem: choose two of Consistency, Availability, Partition tolerance.
