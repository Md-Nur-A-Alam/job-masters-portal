---
title: Relational Algebra & SQL
bn: রিলেশনাল অ্যালজেব্রা ও SQL
source: Cloud IT Solution (Nipun), pages 565–580 · Lecture notes from Labid Bhai (10th batch)
pdf: dbms/Relational-Algebra.pdf
---

@@page 565

## Relational algebra

Relational algebra defines the basic set of operations of the relational database model. A sequence of relational algebra operations forms a **relational algebra expression**, and the result of this expression is the result of a database query.

- A set of operators (unary or binary) that take relation instances as arguments and return new relations.
- Gives a **procedural** method of specifying a retrieval query (SQL, in contrast, is declarative).
- Forms the core component of a relational query engine.
- SQL queries are internally **translated into RA expressions**.
- Provides a framework for **query optimization**.

**Role of relational algebra:** SQL query → Relational algebra expression → Query execution plan → Executable code.

### Relational operations

A collection of simple "low-level" operations used to manipulate relations.

- Provides a procedural way to query a database.
- Input is **one or more** relations.
- Output is **one** relation.

They are unary and binary operations:

| Unary operators | Binary operators |
|---|---|
| Select (σ) | Union (∪) |
| Project (Π) | Intersection (∩) |
| *(also Rename ρ)* | Difference (−) |
| | Join (⋈) |
| | Cartesian product (×) |

> **Extra:** The six *fundamental* operations are select, project, union, set difference, Cartesian product and rename. Intersection, join and division can be written using them (for example $r \cap s = r - (r - s)$).

@@page 566

## Select operator (σ)

The select operator is a **unary** operator. It selects those **tuples (rows)** of a relation that satisfy a given condition.

**Notation:** $\sigma_{\theta}(r)$

- σ: select operator (read as *sigma*)
- θ: selection condition
- r: relation name

The result is a relation with the **same schema** as r, containing the tuples of r that satisfy the condition.

**Syntax:** $\sigma_{condition}(relation)$

**Example table: Student**

| Roll | Name | Address | Age |
|---|---|---|---|
| 1 | Rahim | Dhaka | 16 |
| 2 | Karim | Chandpur | 18 |
| 3 | Morjina | Dhaka | 32 |
| 4 | Jorina | Sylhet | 23 |

The selection condition can use the operators <, ≤, ≥, >, =, ≠ and can join conditions with ∧ (AND), ∨ (OR), ¬ (NOT).

**1. Select all records from the Student table**
- SQL: `SELECT * FROM Student`
- RA: $Student$ *(the book writes σ(Student); with no condition the relation itself is the answer)*

**2. Select all records from the Student table where address is Dhaka**
- SQL: `SELECT * FROM Student WHERE Address = "Dhaka"`
- RA: $\sigma_{Address='Dhaka'}(Student)$
- Result: Rahim (1), Morjina (3)

**3. Select all records where address is Dhaka and age is more than 25**
- SQL: `SELECT * FROM Student WHERE Address = "Dhaka" AND Age > 25`
- RA: $\sigma_{Address='Dhaka' \land Age>25}(Student)$
- Result: Morjina (3)

## Project operator (Π)

The project operator is a **unary** operator. It keeps only the **required attributes (columns)** of a relation and throws away the others. Duplicate rows are removed from the result, because a relation is a set.

**1. Select the name of all students**
- SQL: `SELECT Name FROM Student`
- RA: $\Pi_{Name}(Student)$

**2. Find name and age from the Student table**
- SQL: `SELECT Name, Age FROM Student`
- RA: $\Pi_{Name, Age}(Student)$

### Using both select and project

**3. Find name and address of all students whose age is below 28**
- SQL: `SELECT Name, Address FROM Student WHERE Age < 28`

@@page 567

- RA: $\Pi_{Name, Address}(\sigma_{Age<28}(Student))$
- Result: Rahim–Dhaka, Karim–Chandpur, Jorina–Sylhet

**4. Select name and address where address is Dhaka and age is more than 25**
- SQL: `SELECT Name, Address FROM Student WHERE Address = "Dhaka" AND Age > 25`
- RA: $\Pi_{Name, Address}(\sigma_{Address='Dhaka' \land Age>25}(Student))$

> **Remember:** σ picks **rows** (horizontal), Π picks **columns** (vertical). Apply σ first, then Π.

## More examples of relational algebra

Consider the database schema below:

- employee (ename, street, city)
- works (ename, cname, salary, jdate)
- company (cname, city)
- manages (ename, mname)

Note: a manager is also an employee of a company.

**1. Find the names of all employees who work for CTI Corporation.**
- SQL: `select ename from works where cname = 'CTI Corporation';`
- RA: $\Pi_{ename}(\sigma_{cname='CTI\ Corporation'}(works))$

**2. Find the names and cities of residence of all employees who work for CTI Corporation.**
- SQL: `select ename, city from employee natural join works where cname = 'CTI Corporation';`
- RA: $\Pi_{ename, city}(\sigma_{cname='CTI\ Corporation'}(employee \bowtie works))$

**3. Find the names, street addresses and cities of residence of all employees who work for CTI Corporation and earn more than Tk. 5000.**
- SQL: `select ename, street, city from employee natural join works where cname = 'CTI Corporation' and salary > 5000;`
- RA: $\Pi_{ename, street, city}(\sigma_{cname='CTI\ Corporation' \land salary>5000}(employee \bowtie works))$

**4. Find the names of all employees who live in the same city and on the same street as their managers.**
- SQL: `select employee.ename from employee natural join manages, employee as emp where mname = emp.ename and employee.street = emp.street and employee.city = emp.city;`
- RA: $\Pi_{employee.ename}(\sigma_{mname=emp.ename \land employee.street=emp.street \land employee.city=emp.city}((employee \bowtie manages) \times \rho_{emp}(employee)))$

> **Book note:** the book prints "manages × emp(employee)" without the brackets; ρ (rename) is the operator that gives the second copy of employee the name *emp*.

**5. Find the names of all employees in this database who do not work for CTI Corporation.**
- SQL: `select ename from works where cname <> 'CTI Corporation';`
- RA: $\Pi_{ename}(\sigma_{cname \neq 'CTI\ Corporation'}(works))$

> **Extra:** if an employee might have no row in *works* at all, the safer answer is $\Pi_{ename}(employee) - \Pi_{ename}(\sigma_{cname='CTI\ Corporation'}(works))$.

**6. Display the average salary of each company.**
- SQL: `select cname, avg(salary) from works group by cname;`
- RA: ${}_{cname}\mathcal{G}_{avg(salary)}(works)$ (𝒢 denotes group by / aggregation)

> **Book note:** the book's SQL omits `group by cname`; without it the query is invalid in standard SQL.

**7. Display the average salary of each company except CTI Corporation.**
- SQL: `select cname, avg(salary) from works where cname <> 'CTI Corporation' group by cname;`
- RA: ${}_{cname}\mathcal{G}_{avg(salary)}(\sigma_{cname \neq 'CTI\ Corporation'}(works))$

> **Book note:** the book's RA line writes "Square Pharma" in the condition; it should be CTI Corporation to match the question.

@@page 568

### Exam question

**Translate the following query into relational algebra** *[SBL AD-2020]*
`SELECT marks FROM STUDENTS WHERE MARKS > 80`

- a) $\pi_{marks}(\sigma_{marks>80}(student))$
- b) $\sigma_{marks}(\pi_{marks>80}(student))$
- c) $\pi_{student}(\sigma_{marks>80}(student))$
- d) $\pi_{student}(\sigma_{marks>80}(mark))$

**Answer: a**

## Structured Query Language (SQL)

If you want to get some information from a database file, you need a **query**. A query is a user request to retrieve data or information with a certain condition. The program goes through all records in the database file and selects those that satisfy the condition. The result of the query is stored in the form of a table, and it must be a **single table**.

### Features of SQL

- SQL is a language of databases. It includes database creation, deletion, fetching rows and modifying rows.
- SQL is a structured query language for storing, manipulating and retrieving data stored in relational databases.
- It allows users to create and drop databases and tables.
- It allows users to create views and functions in a database.
- It allows users to set permissions on tables and views.
- The standard SQL commands to interact with a relational database are CREATE, SELECT, UPDATE, INSERT, DROP and DELETE.

### Query processing in DBMS

Query processing is the activity of extracting data from the database. The steps are:

1. Parsing and translation
2. Optimization
3. Evaluation

**1. What is the wrong statement for SQL?** *[SBL AD-2020]*
a) Non-procedural language · b) Input can be several tables · c) Output is always a single table · d) Output can be multiple tables
**Answer: d**

**2. Which one is not a step of SQL query processing?** *[SBL AD-2020]*
a) Parsing · b) Translation · c) Optimization · d) None
**Answer: d**

### Basic structure

The basic structure of an SQL expression consists of **select**, **from** and **where** clauses.

| SQL clause | Relational algebra |
|---|---|
| `select` lists the attributes to be copied | **Project** (Π) |
| `from` lists the relations to be used | **Cartesian product** (×) |
| `where` gives the condition | **Selection** predicate (σ) |

So `select A1, A2 from r1, r2 where P` = $\Pi_{A1, A2}(\sigma_P(r1 \times r2))$.

@@page 569

## DML and DDL

SQL is divided into two languages *(memory trick written in the notes: **SUDI**: Select, Update, Delete, Insert)*:

**1. DML (Data Manipulation Language)**
- `SELECT`: extracts data from a database table.
- `UPDATE`: updates data in a database table.
- `DELETE`: deletes data from a database table.
- `INSERT INTO`: inserts new data into a database table.

**2. DDL (Data Definition Language)**
- `CREATE TABLE`: creates a new database table.
- `ALTER TABLE`: alters a database table.
- `DROP TABLE`: deletes a database table.
- `CREATE INDEX`: creates an index (search key).
- `DROP INDEX`: deletes an index.
- `RENAME`: changes the name of a table.

> **Extra:** two more groups are often asked: **DCL** (`GRANT`, `REVOKE`) and **TCL** (`COMMIT`, `ROLLBACK`, `SAVEPOINT`). `TRUNCATE` is DDL.

## Practice queries

Consider the following tables.

**EmployeeDetails**

| EmpId | FullName | ManagerId | DateOfJoining |
|---|---|---|---|
| 121 | John Snow | 321 | 01/31/2014 |
| 321 | Walter White | 986 | 01/30/2015 |
| 421 | Kuldeep Rana | 876 | 27/11/2016 |

**EmployeeSalary**

| EmpId | Project | Salary |
|---|---|---|
| 121 | P1 | 8000 |
| 321 | P2 | 1000 |
| 421 | P1 | 12000 |

**1. Fetch the count of employees working in project 'P1'.**

```sql
SELECT COUNT(*) FROM EmployeeSalary WHERE Project = 'P1';
```

Operators used in a WHERE condition: =, <> (not equal, also !=), >, <, >=, <=. *(Answer here: 2)*

**2. Fetch employee names having salary greater than or equal to 5000 and less than or equal to 10000.**

```sql
SELECT FullName FROM EmployeeDetails
WHERE EmpId IN (SELECT EmpId FROM EmployeeSalary WHERE Salary BETWEEN 5000 AND 10000);
```

`BETWEEN` includes both ends. *(Answer here: John Snow)*

**3. Fetch project-wise count of employees sorted by the count in descending order.**

```sql
SELECT Project, COUNT(EmpId) AS EmpProjectCount
FROM EmployeeSalary
GROUP BY Project
ORDER BY EmpProjectCount DESC;
```

**4. Fetch only the first name (the string before the space) from the FullName column.**

MySQL:

```sql
SELECT MID(FullName, 1, LOCATE(' ', FullName)) FROM EmployeeDetails;
```

SQL Server, using SUBSTRING:

```sql
SELECT SUBSTRING(FullName, 1, CHARINDEX(' ', FullName)) FROM EmployeeDetails;
```

@@page 570

We can also use `LEFT`, which returns the left part of a string up to the given number of characters:

```sql
SELECT LEFT(FullName, CHARINDEX(' ', FullName) - 1) FROM EmployeeDetails;
```

> **Book note:** the book starts MID/SUBSTRING at position 0. SQL string positions start at **1**, so 1 is used above. The MID/SUBSTRING versions also keep the trailing space; LEFT with −1 does not.

**5. Fetch employee names and salary records. Return employee details even if the salary record is not present.**

```sql
SELECT E.FullName, S.Salary
FROM EmployeeDetails E LEFT JOIN EmployeeSalary S
ON E.EmpId = S.EmpId;
```

A **LEFT JOIN** keeps every row of the left table; missing salary values come back as NULL.

**6. Fetch all employees who are also managers.**

```sql
SELECT DISTINCT E.FullName
FROM EmployeeDetails E
INNER JOIN EmployeeDetails M ON E.EmpId = M.ManagerId;
```

This is a **self join**. *(Answer here: Walter White, because 321 is John Snow's manager.)*

**7. Fetch all employee records from EmployeeDetails who have a salary record in EmployeeSalary.**

```sql
SELECT * FROM EmployeeDetails E
WHERE EXISTS (SELECT * FROM EmployeeSalary S WHERE E.EmpId = S.EmpId);
```

**Subqueries: `=` vs `IN`**

- When the subquery returns **one row**, `=` can be used:
  `SELECT * FROM student WHERE id = (SELECT id FROM student WHERE salary = (SELECT MAX(salary) FROM student));`
- When the subquery returns **more than one row**, use `IN`:
  `SELECT * FROM student WHERE id IN (SELECT id FROM student WHERE salary < (SELECT MAX(salary) FROM student));`

**8. Fetch duplicate records from a table.**

```sql
SELECT EmpId, Project, Salary, COUNT(*)
FROM EmployeeSalary
GROUP BY EmpId, Project, Salary
HAVING COUNT(*) > 1;
```

`HAVING` filters groups; `WHERE` filters rows before grouping.

**9. Remove duplicates from a table without using a temporary table.**

Book's version:

```sql
DELETE FROM EmployeeSalary
WHERE EmpId IN (
  SELECT EmpId FROM EmployeeSalary
  GROUP BY Project, Salary
  HAVING COUNT(*) > 1);
```

Using rowid in Oracle (keeps one copy of each EmpId):

```sql
DELETE FROM EmployeeSalary
WHERE rowid NOT IN (SELECT MAX(rowid) FROM EmployeeSalary GROUP BY EmpId);
```

> **Book note:** the first version deletes **every** copy of a duplicated row, not just the extra copies, and its subquery selects EmpId without grouping by it. The rowid version is the correct way to keep one copy.

**10. Fetch only odd rows from a table.**

```sql
SELECT E.EmpId, E.Project, E.Salary
FROM (
  SELECT *, ROW_NUMBER() OVER (ORDER BY EmpId) AS RowNumber
  FROM EmployeeSalary
) E
WHERE E.RowNumber % 2 = 1;
```

@@page 571

**11. Fetch only even rows from a table.**

```sql
SELECT E.EmpId, E.Project, E.Salary
FROM (
  SELECT *, ROW_NUMBER() OVER (ORDER BY EmpId) AS RowNumber
  FROM EmployeeSalary
) E
WHERE E.RowNumber % 2 = 0;
```

**12. Create a new table with data and structure copied from another table.**

```sql
SELECT * INTO newTable FROM EmployeeDetails;
```

**13. Create an empty table with the same structure as another table.**

```sql
SELECT * INTO newTable FROM EmployeeDetails WHERE 1 = 0;
```

The condition `1 = 0` is never true, so only the structure is copied. *(In MySQL/Oracle: `CREATE TABLE newTable AS SELECT * FROM EmployeeDetails WHERE 1 = 0;`)*

**14. Fetch common records between two tables.**

```sql
SELECT * FROM EmployeeSalary
INTERSECT
SELECT * FROM ManagerSalary;
```

**15. Fetch records present in one table but not in another.**

```sql
SELECT * FROM EmployeeSalary
MINUS
SELECT * FROM ManagerSalary;
```

`MINUS` is Oracle; SQL Server and PostgreSQL use `EXCEPT`.

**16. Find the current date-time.**

| DBMS | Query |
|---|---|
| MySQL | `SELECT NOW();` |
| SQL Server | `SELECT GETDATE();` |
| Oracle | `SELECT SYSDATE FROM DUAL;` |

**17. Fetch all employees from EmployeeDetails who joined in the year 2016.**

```sql
SELECT * FROM EmployeeDetails
WHERE DateOfJoining BETWEEN '2016-01-01' AND '2016-12-31';
```

Using YEAR in MySQL:

```sql
SELECT * FROM EmployeeDetails WHERE YEAR(DateOfJoining) = 2016;
```

> **Book note:** the book queries `EmployeeSalary` here, but DateOfJoining is a column of **EmployeeDetails**.

**18. Fetch the top n records.**

MySQL, using LIMIT:

```sql
SELECT * FROM EmployeeSalary ORDER BY Salary DESC LIMIT N;
```

@@page 572

SQL Server, using TOP:

```sql
SELECT TOP N * FROM EmployeeSalary ORDER BY Salary DESC;
```

Oracle, using ROWNUM:

```sql
SELECT * FROM (SELECT * FROM EmployeeSalary ORDER BY Salary DESC)
WHERE ROWNUM <= 3;
```

**19. Find the nth highest salary.**

Using TOP (SQL Server):

```sql
SELECT TOP 1 Salary
FROM (
  SELECT DISTINCT TOP N Salary
  FROM Employee
  ORDER BY Salary DESC
) AS T
ORDER BY Salary ASC;
```

Using LIMIT (MySQL): skip N−1 rows, take 1.

```sql
SELECT DISTINCT Salary FROM Employee ORDER BY Salary DESC LIMIT N-1, 1;
```

**20. Find the 3rd highest salary without using TOP/LIMIT.**

```sql
SELECT Salary
FROM EmployeeSalary Emp1
WHERE 2 = (
  SELECT COUNT(DISTINCT Emp2.Salary)
  FROM EmployeeSalary Emp2
  WHERE Emp2.Salary > Emp1.Salary
);
```

For the nth highest salary, replace 2 with **N − 1**: a salary is the nth highest when exactly N − 1 distinct salaries are greater than it. This is a **correlated subquery** (the inner query uses Emp1 from the outer query).

## LIKE condition

The `LIKE` operator lists all rows whose column values match a specified pattern. It is useful when you want to match a pattern or do not know the whole value.

- `%` matches any number of characters (zero or more), before or after the pattern.
- `_` matches exactly one character.

**Syntax:** `SELECT column FROM table WHERE column LIKE pattern`

| Query | Finds |
|---|---|
| `WHERE FullName LIKE 'joh%'` | values that **start** with "joh" |
| `WHERE FullName LIKE '%joh'` | values that **end** with "joh" |
| `WHERE FullName LIKE '%joh%'` | values with "joh" in **any position** |
| `WHERE FullName LIKE '_r%'` | values with "r" in the **second position** |

@@page 573

> **Book note:** the book's comments are shifted by one line on this page (the "start with" comment sits above the `%joh` query), and the last pattern is printed as `'-h%'`. The table above pairs each pattern with its correct meaning; `_` (underscore) is the one-character wildcard.

**22. Select the top ten percent of roll numbers from the grade table.**

```sql
SELECT * FROM grade g1
WHERE ROUND((SELECT COUNT(*) FROM grade) * 0.10) >
      (SELECT COUNT(DISTINCT g2.id) FROM grade g2 WHERE g2.id > g1.id);
```

> **Book note:** the book compares `grade.id > grade.id` (the same column, always false). The two copies of the table need different aliases, as above. In SQL Server you can simply write `SELECT TOP 10 PERCENT * FROM grade ORDER BY id DESC;`.

## Oracle database queries (table create, DDL, DML, trigger, function)

### Create tables

```sql
create table stu_info (
  id   varchar2(12),
  name varchar2(12),
  dept varchar2(12),
  year varchar2(12),
  constraint pk_001 primary key (id)
);

create table stu_det (
  id     varchar2(12),
  acc    number,
  dist   varchar2(12),
  income number,
  constraint pk_02 primary key (id),
  constraint fk_001 foreign key (id) references stu_info (id)
);

create table stu_acc (
  id   varchar2(12),
  mob  number,
  bra  varchar2(12),
  bal  number,
  constraint pk_03 primary key (id),
  constraint fk_002 foreign key (id) references stu_det (id)
);
```

Each table's `id` is both its primary key and a foreign key to the table before it, so rows must be inserted in the order stu_info → stu_det → stu_acc.

### Insert into stu_info

@@page 574

```sql
insert into stu_info values ('CE08010', 'Rasel', 'CSE', '4th');
insert into stu_info values ('CE09010', 'Faysal', 'CSE', '3rd');
```

### Insert into stu_det

```sql
insert into stu_det values ('CE08010', 111, 'Dhaka', 4500);
insert into stu_det values ('CE09010', 222, 'Khulna', 7000);
```

### Insert into stu_acc

```sql
insert into stu_acc values ('CE08010', 01722410854, 'Dhaka', 5600);
insert into stu_acc values ('CE09010', 01923456789, 'Khulna', 2000);
```

### Queries

**1. Show id, name, mobile, income and balance of every student (join of three tables).**

```sql
select stu_info.id, stu_info.name, stu_acc.mob, stu_det.income, stu_acc.bal
from stu_info, stu_det, stu_acc
where stu_info.id = stu_det.id and stu_det.id = stu_acc.id;
```

**2. Department, balance and income groups whose average balance is above 3000.**

```sql
select distinct dept, bal, income
from stu_info, stu_det, stu_acc
where stu_info.id = stu_det.id and stu_det.id = stu_acc.id
group by dept, bal, income
having avg(bal) > 3000;
```

**3. Add 15% to balances above 4000 and 10% to the rest (CASE in UPDATE).**

```sql
update stu_acc set bal = case when bal > 4000 then bal * 1.15 else bal * 1.10 end;
```

**4. Count names that contain "Sh" or "ra".**

```sql
select count(name) from stu_info where name like '%Sh%' or name like '%ra%';
```

**5. Count students whose income is from 1000 to 5000.**

```sql
select count(id) from stu_det where income >= 1000 and income <= 5000;
-- or
select count(id) as Range from stu_det where income between 1000 and 5000;
```

**6. Rename students whose balance is above 7500 (UPDATE with a subquery).**

```sql
update stu_info set name = 'shafiq'
where id in (select a.id from stu_acc a where a.bal > 7500);
```

### Create function

```sql
create table funn (
  id   varchar2(12),
  name varchar2(12),
  acc  number,
  bal  number
);
insert into funn values ('CE10031', 'Nipu', 101, 100);
insert into funn values ('CE10032', 'fuad', 102, 200);
insert into funn values ('CE10033', 'Akas', 103, 300);
```

**A function that takes an id as its parameter and returns the name:**

```sql
CREATE OR REPLACE FUNCTION get_bal (id1 IN varchar2)
  RETURN varchar2
IS
  name varchar2(10);
BEGIN
  SELECT a.name INTO name FROM funn a WHERE a.id = id1;
  RETURN (name);
END;
```

@@page 575

```sql
select get_bal('CE10032') from dual;   -- returns 'fuad'
```

> **Book note:** this function returns a name but is called `get_bal`; a name such as `get_name` would be clearer. `DUAL` is Oracle's one-row dummy table, used to call a function or show a value.

**A function that takes an id as its parameter and returns the balance:**

```sql
create table balance_info (
  id      number(20),
  balance number(20)
);
insert into balance_info values (4, 5000.5478);

CREATE OR REPLACE FUNCTION get_bal (acc_no IN NUMBER)
  RETURN NUMBER
IS
  acc_bal NUMBER(10, 2);
BEGIN
  SELECT a.balance INTO acc_bal FROM balance_info a WHERE a.id = acc_no;
  RETURN (acc_bal);
END;

select get_bal(4) from dual;
```

> **Extra:** `balance` is declared `number(20)` (no decimals), so 5000.5478 is stored as 5001.

### Procedure

A procedure that returns the rows of all three tables for one student through **ref cursors** (OUT parameters):

```sql
create or replace procedure select_student (
  c_id   in  varchar2,
  mycur  out sys_refcursor,
  mycur1 out sys_refcursor,
  mycur2 out sys_refcursor)
is
begin
  open mycur  for SELECT * FROM stu_info WHERE stu_info.id = c_id;
  open mycur1 for SELECT * FROM stu_det  WHERE stu_det.id  = c_id;
  open mycur2 for SELECT * FROM stu_acc  WHERE stu_acc.id  = c_id;
end;
/
```

Calling it from an anonymous block:

```sql
set serveroutput on
declare
  testcur  sys_refcursor;
  testcur1 sys_refcursor;
  testcur2 sys_refcursor;
  row  stu_info%rowtype;
  row1 stu_det%rowtype;
  row2 stu_acc%rowtype;
@@page 576
begin
  select_student('CE09010', testcur, testcur1, testcur2);
  loop
    fetch testcur  into row;
    fetch testcur1 into row1;
    fetch testcur2 into row2;
    exit when testcur%NOTFOUND;
    exit when testcur1%NOTFOUND;
    exit when testcur2%NOTFOUND;
    dbms_output.put_line(row.id || '---' || row.name || '---' || row1.acc || '---'
                         || row1.dist || '---' || row2.mob || '---' || row2.bal);
  end loop;
end;
/
```

`%rowtype` declares a variable with the same columns as a table row; `%NOTFOUND` becomes true when a fetch returns no row; `||` joins strings.

### Trigger

A trigger runs automatically when an event (INSERT, UPDATE, DELETE) happens on a table.

```sql
create table stu_1 (id varchar2(12), name varchar2(12), dept varchar2(12));
create table stu_2 (id varchar2(12), name varchar2(12), dept varchar2(12));

CREATE OR REPLACE TRIGGER before_stu_1_name_insert
  BEFORE INSERT ON stu_1
  FOR EACH ROW
BEGIN
  dbms_output.put_line('id = '   || :old.id);
  dbms_output.put_line('name = ' || :old.name);
  dbms_output.put_line('dept = ' || :old.dept);
  INSERT INTO stu_2 (id, name, dept) VALUES (:new.id, :new.name, :new.dept);
END before_stu_1_name_insert;

insert into stu_1 values ('10033', 'fuad', 'cse');
insert into stu_1 values ('10043', 'akas', 'cse');
```

Every row inserted into stu_1 is copied into stu_2. `:new` holds the incoming row; `:old` holds the previous row, which is **empty (NULL) for an INSERT**, so the three put_line calls print blank values here.

### Trigger 2: audit a large salary cut

@@page 577

```sql
create table myaudit (
  id        VARCHAR2(10) NOT NULL,
  old_value VARCHAR2(30),
  new_value VARCHAR2(30)
);

create table Employee (
  ID          VARCHAR2(2) NOT NULL,
  First_Name  VARCHAR2(10),
  Last_Name   VARCHAR2(10),
  Start_Date  DATE,
  End_Date    DATE,
  Salary      Number(8,2),
  City        VARCHAR2(10),
  Description VARCHAR2(11)
);

insert into Employee values ('01', 'Jason',  'Martin',  to_date('19960725','YYYYMMDD'), to_date('20060725','YYYYMMDD'), 1234.56, 'Toronto',   'Programmer');
insert into Employee values ('02', 'Alison', 'Mathews', to_date('19760321','YYYYMMDD'), to_date('19860221','YYYYMMDD'), 6661.78, 'Vancouver', 'Tester');
insert into Employee values ('03', 'James',  'Smith',   to_date('19781212','YYYYMMDD'), to_date('19900315','YYYYMMDD'), 6544.78, 'Vancouver', 'Tester');
insert into Employee values ('04', 'Celia',  'Rice',    to_date('19821024','YYYYMMDD'), to_date('19990421','YYYYMMDD'), 2344.78, 'Vancouver', 'Manager');
```

```sql
CREATE OR REPLACE TRIGGER before_employee_salary_update
  BEFORE UPDATE OF salary ON employee
  FOR EACH ROW WHEN (new.salary < old.salary * 0.75)
BEGIN
  dbms_output.put_line('id = ' || :old.id);
  dbms_output.put_line('Old salary = ' || :old.salary);
  dbms_output.put_line('New salary = ' || :new.salary);
  dbms_output.put_line('The salary reduction is more than 25%');
  INSERT INTO myaudit (id, old_value, new_value) VALUES (:old.id, :old.salary, :new.salary);
END before_employee_salary_update;
```

The trigger fires only when the new salary is **less than 75%** of the old one (a cut of more than 25%). In the `WHEN` clause `new`/`old` are written **without** the colon; inside the body they need it.

@@page 578

**Effect:**

```sql
update employee set salary = 0;
select * from employee;
select * from myaudit;   -- one audit row for each of the 4 employees
```

> **Book note:** the book writes `select * form employee`; it should be `from`.

## Previous year questions

**1. Table programmer has 10 records. It has a non-NULL SALARY column which is also unique. What will be the output of the SQL statement?** *[Com AP-2021]*
`SELECT COUNT(*) FROM programmer WHERE SALARY > ALL (SELECT SALARY FROM programmer)`
a) 0 · b) 5 · c) 9 · d) 10
**Answer: a.** No salary can be greater than *all* salaries, because it is never greater than itself.

**2. Find the output for:** `SELECT COUNT(*) FROM Employee, Employee, Employee`

| eid | name | dept |
|---|---|---|
| E101 | John | HRM |
| E102 | Lucky | Marketing |
| E103 | Rick | Management |

a) 4 · b) 16 · c) 32 · d) 27
**Answer: d.** Listing a table three times in FROM is a Cartesian product: 3 × 3 × 3 = 27.

**3. In SQL, aggregate functions can be used in the select list or the ____ clause of a select statement or subquery. They cannot be used in a ____ clause.** *[SBL, RBL, BKB (AP)-2018]*
a) Where, having · b) Having, where · c) Group by, Having · d) Group by, Where
**Answer: b**

**4. Write a query to select the top 10% rows from the grade table.** *[HBL, KB (AP)-2018]*
See query 22 above. SQL Server: `SELECT TOP 10 PERCENT * FROM grade;`

**5. Three tables are given:** *[Palli Sanchay Bank (ADA)-2018]*
Customer(cust_id, Name, Address, Sales_id), Order(Order_id, cust_id, Date, Sales_id), Salesman(Sales_id, commission)

I. Find the customer details for those salesmen who get commission greater than 12%.

```sql
SELECT C.* FROM Customer C
JOIN Salesman S ON C.Sales_id = S.Sales_id
WHERE S.commission > 0.12;
```

II. Count the orders of each salesman by date.

```sql
SELECT Sales_id, Date, COUNT(Order_id) AS total_orders
FROM "Order"
GROUP BY Sales_id, Date;
```

*(Order is a reserved word, so it is quoted.)*

**6. Which one is not a unary operation in relational algebra?** *[SBL Ofc (IT)-2020]*
a) Select · b) Project · c) Union · d) Rename
**Answer: c**

**7. Query to find even-numbered rows (id column) from a given table.** *[RAKUB-2021]*
Solution: `SELECT * FROM table WHERE id % 2 = 0;` *(Oracle: `WHERE MOD(id, 2) = 0`)*

**8. Suppose you have two tables, Employee(emp_name, dept_id, salary) and Department(dept_id, dept_name). Update the salary with a 10% increase using the Department table. Give an appropriate example.** *[Pubali Bank Ltd (SO)-2018]*

@@page 579

```sql
UPDATE Employee
SET salary = salary * 1.10
WHERE dept_id IN (SELECT dept_id FROM Department WHERE dept_name = 'Sales');
```

**9. Write an SQL query to insert a tuple in the table Employee(ID, Name, Designation, Salary).** *[NESCO (AM)-2018]*

```sql
INSERT INTO Employee (ID, Name, Designation, Salary) VALUES (101, 'Rahim', 'Officer', 35000);
```

**10. Show the second maximum salary from a table.** *[BPSC (AP)-2018] [BB (AP)-2016]*

```sql
SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);
```

**11. Department-wise salary calculation using SQL.** *[BPSC (AP)-2018]*

```sql
SELECT dept_id, SUM(salary) AS total, AVG(salary) AS average, COUNT(*) AS employees
FROM Employee GROUP BY dept_id;
```

**12. What is the SQL query for showing only the duplicate rows in student(stdid, name, gpa)?** *[ABL O (ICT)-2017]*

```sql
SELECT name, gpa, COUNT(*) FROM student GROUP BY name, gpa HAVING COUNT(*) > 1;
```

**13. Given employee(id, name, salary, dept_id) and department(dept_id, dept_name), find the MAX salary and AVERAGE salary for a specific department.** *[DBBL (Software)-2016]*

```sql
SELECT d.dept_name, MAX(e.salary) AS max_salary, AVG(e.salary) AS avg_salary
FROM employee e JOIN department d ON e.dept_id = d.dept_id
WHERE d.dept_name = 'CSE'
GROUP BY d.dept_name;
```

**14. Write a PL/SQL program to find the highest paid employees from the employee table and store them in the HighestPaidEmp table.** *[DBBL (Software)-2018]*

```sql
BEGIN
  INSERT INTO HighestPaidEmp
    SELECT * FROM employee WHERE salary = (SELECT MAX(salary) FROM employee);
  COMMIT;
END;
/
```

*(Solutions for questions 4–5 and 7–14 are added in these notes; the book gives only the questions.)*

## Model test

**1. In SQL, which of the following is not a data definition language command?**
a) RENAME · b) REVOKE · c) GRANT · d) UPDATE

**2. Which of the following displays the unique values of the column?** `SELECT ____ dept_name FROM instructor;`
a) All · b) From · c) Distinct · d) Name

**3. The ____ clause is used to list the attributes desired in the result of a query.**
a) Where · b) Select · c) From · d) Distinct

**4. Which of the following statements contains an error?**
a) `Select * from emp where empid = 10003;`
b) `Select empid from emp where empid = 10006;`
c) `Select empid from emp;`
d) `Select empid where empid = 1009 and lastname = 'GELLER';`

**5. A ____ indicates an absent value that may exist but be unknown or that may not exist at all.**
a) Empty tuple · b) New value · c) Null value · d) Old value

**6. Which of the following should be used to find the mean of the salary?** `SELECT ____ FROM instructor WHERE dept_name = 'Comp. Sci.';`
a) Mean(salary) · b) Avg(salary) · c) Sum(salary) · d) Count(salary)

**7. Which of the join operations does not preserve non-matched tuples?**
a) Left outer join · b) Right outer join · c) Inner join · d) Natural join

@@page 580

**8. What type of join is needed when you wish to include rows that do not have matching values?**
a) Equi-join · b) Natural join · c) Outer join · d) All of the mentioned

**9. Functional dependencies are the types of constraints that are based on ____.**
a) Key · b) Key revisited · c) Superset key · d) None of the mentioned

**10. Which form simplifies and ensures that there are minimal data aggregates and repetitive groups?**
a) 1NF · b) 2NF · c) 3NF · d) All of the mentioned

### Model test answers

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|
| d | c | b | d | c | b | c | c | a | c |

> **Notes on the key:** Q1: REVOKE and GRANT are not DDL either (they are **DCL**); UPDATE is the expected answer because it is DML. Q4: option d has no FROM clause. Q7: natural join is also an inner join, so it also drops non-matched tuples; the expected answer is c.
