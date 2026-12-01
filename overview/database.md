# Databases (SQL + MongoDB): Interview Revision
Everything worth recalling before a database interview, from tables and joins to isolation, sharding and MongoDB.
SQL here is **standard SQL that was run on SQLite 3.43** unless a block says otherwise. MongoDB and PostgreSQL/MySQL-only snippets are marked.

## 🗺️ Map <a id="map"></a>
```text
   QUERYING            SCHEMA DESIGN          SPEED
   joins ──┐           keys ──┐               B-tree ──┐
   group ──┤           1NF-BCNF┤              composite┤
   window ─┤           constr. ┤              covering ┤
   CTE ────┤           denorm ─┤              EXPLAIN ─┤
           \                   \                       \
            ────────────────────►     DATABASES     ◄────────────────
           /                   /                       /
   ACID ───┤           embed/ref┤             replicas ┤
   isolation┤          pipeline ┤             sharding ┤
   locks ──┤           indexes ─┤             CAP ─────┤
   MVCC ───┘           oplog ───┘             pooling ─┘
   CORRECTNESS         MONGODB                SCALE
```

| Part | Sections |
|---|---|
| Query | [1 Basics](#s1) · [2 Filtering & NULL](#s2) · [3 Joins](#s3) · [4 Grouping](#s4) · [5 Subqueries & CTEs](#s5) · [6 Window functions](#s6) |
| Design | [7 Keys & constraints](#s7) · [8 Normalization](#s8) |
| Speed | [9 Indexes](#s9) · [10 EXPLAIN](#s10) · [11 Pagination](#s11) |
| Correctness | [12 ACID](#s12) · [13 Isolation](#s13) · [14 Locks & deadlocks](#s14) |
| App side | [15 N+1 & ORMs](#s15) · [16 SQL injection](#s16) · [17 Pooling](#s17) |
| Scale | [18 Replication, sharding, CAP](#s18) |
| MongoDB | [19 CRUD](#s19) · [20 Modelling](#s20) · [21 Aggregation](#s21) · [22 Indexes](#s22) · [23 Replica sets](#s23) · [24 Sharding](#s24) |
| Choose | [25 SQL vs NoSQL](#s25) |
| Practise | [Coding questions](#code) · [Q&A](#qa) · [Traps](#traps) · [Checklist](#check) |

## ⚡ 10-minute revision <a id="ten"></a>
1. Logical order: **FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT**.
2. **WHERE filters rows, HAVING filters groups.**
3. **NULL means unknown.** `NULL = NULL` is NULL, not true. Use `IS NULL`.
4. `COUNT(*)` counts rows. `COUNT(col)` skips NULLs. Every aggregate except `COUNT(*)` ignores NULLs.
5. **LEFT JOIN + WHERE on the right table** turns into an inner join. Put that filter in `ON`.
6. `NOT IN (list with a NULL)` returns **no rows**. Use `NOT EXISTS`.
7. `ROW_NUMBER` = 1,2,3,4. `RANK` = 1,2,2,4. `DENSE_RANK` = 1,2,2,3.
8. **Window functions keep every row.** GROUP BY collapses rows.
9. **Primary key** = unique + not null. **Foreign key** lives in the child table.
10. **3NF**: every non-key column depends on the key, the whole key, and nothing but the key.
11. A **B-tree** index makes lookup O(log n), serves ranges and sorting, and slows writes.
12. Composite index `(a,b,c)` follows the **leftmost prefix** rule. Equality columns first, then range.
13. A **covering index** holds every column the query needs, so the table isn't touched.
14. A function on a column (`LOWER(name)`) or a leading wildcard (`LIKE '%x'`) defeats a plain index.
15. **ACID**: atomicity, consistency, isolation, durability. Durability comes from the **write-ahead log**.
16. Isolation: read uncommitted < read committed < repeatable read < **serializable**.
17. Default isolation: **PostgreSQL, Oracle, SQL Server = read committed. MySQL InnoDB = repeatable read.**
18. **MVCC**: readers see a snapshot, so readers don't block writers.
19. **Deadlock** fix: lock in the same order, keep transactions short, retry the victim.
20. **N+1** = one query for the list plus one per row. Fix with a join, `IN`, or eager loading.
21. **SQL injection** fix: parameterized queries. Always.
22. MongoDB: **embed** what is read together and bounded. **Reference** what is unbounded or shared. Document limit **16 MB**.
23. Mongo compound index order: **ESR** = Equality, Sort, Range.
24. **CAP**: during a partition, choose consistency or availability. Partition tolerance isn't optional.
25. **Replication scales reads. Sharding scales writes and storage.**

### Sample data used below
```sql
CREATE TABLE dept (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE emp  (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, manager_id INTEGER, salary INTEGER);
INSERT INTO dept VALUES (1,'Eng'),(2,'Sales'),(3,'HR');
INSERT INTO emp VALUES (1,'Asha',1,NULL,120),(2,'Ravi',1,1,90),(3,'Priya',1,1,90),
                       (4,'Neha',2,1,70),(5,'Sam',2,4,60),(6,'Omar',NULL,1,50);
```
Edge cases: **HR has no employees** and **Omar has no department**.

## 1. Relational basics 🔥 <a id="s1"></a>
A **database** is organized data. A **DBMS** (PostgreSQL, MySQL, SQLite) is the software that stores, queries and protects it.
**SQL** is a language, not a product. It is **declarative**: you say what you want, the **optimizer** picks how.

**View** = saved query. **Materialized view** = saved result, must be refreshed. **Trigger** = code that runs on a change. **Schema** = tables, columns, types, constraints.

Command groups: **DDL** `CREATE ALTER DROP TRUNCATE` · **DML** `INSERT UPDATE DELETE MERGE` · **DQL** `SELECT` · **DCL** `GRANT REVOKE` · **TCL** `COMMIT ROLLBACK`

| | `DELETE` | `TRUNCATE` | `DROP` |
|---|---|---|---|
| Removes | chosen rows | all rows | table itself |
| `WHERE` | yes | no | no |
| Row triggers | fire | usually don't | no |
| Speed | slower, logs rows | fast | fast |
| Rollback | yes | PostgreSQL, SQL Server yes; MySQL, Oracle no | same as TRUNCATE |

SQLite has no `TRUNCATE`. **Upsert** (PostgreSQL and SQLite syntax; MySQL uses `ON DUPLICATE KEY UPDATE`, SQL Server `MERGE`):
```sql
INSERT INTO stock VALUES ('A',5) ON CONFLICT (sku) DO UPDATE SET qty = stock.qty + excluded.qty;
```

### Execution order explains most errors
```text
 written:  SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT
 logical:  FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT
                        │                            │
             aliases don't exist yet          aliases are created here
```
- A **SELECT alias can't be used in standard `WHERE`**, but works in `ORDER BY`. SQLite and MySQL relax parts of this.
- Always write `WHERE` on `UPDATE`/`DELETE`. Run it as a `SELECT` first.

## 2. Filtering and NULL 🔥 <a id="s2"></a>
**AND binds tighter than OR**, so use brackets. `BETWEEN` is **inclusive** (for timestamps use `>= start AND < next_day`).
`LIKE`: `%` any length, `_` one character. `COALESCE(a,b)` = first non-NULL. `x / NULLIF(y,0)` avoids divide by zero.

**Three-valued logic:** TRUE, FALSE, UNKNOWN. `WHERE` keeps only TRUE.

| Expression | Result | Why |
|---|---|---|
| `NULL = NULL` | NULL | unknown vs unknown |
| `NULL <> 1` | NULL | unknown |
| `dept_id <> 1` on our data | 2 rows | Omar's NULL is dropped |
| `2 NOT IN (1, NULL)` | NULL | `2<>1 AND 2<>NULL` is unknown |
| `SUM` over zero rows | NULL | `COUNT` gives 0 |
| `5 / 2` | 2 | integer division in SQLite, PostgreSQL, SQL Server. MySQL gives 2.5 |

- `LIKE` case: PostgreSQL is sensitive (use `ILIKE`), MySQL depends on collation, SQLite ignores case for ASCII.
- `''` is **not** NULL, so `NOT NULL` accepts it. Oracle is the exception: it treats `''` as NULL.
- NULL sort position differs: first in SQLite/MySQL ascending, last in PostgreSQL.

## 3. Joins 🔥 <a id="s3"></a>
A join combines rows from two tables by a condition.
```text
 INNER        LEFT         RIGHT        FULL         CROSS
 (A ∩ B)      all A        all B        all A + B    every A × every B
  A[██]B      [███]█ ]     [ █[███]     [███████]    n × m rows
```

| Join on `emp`, `dept` | Rows | Includes |
|---|---|---|
| `INNER JOIN` | 5 | matches only. No Omar, no HR |
| `dept LEFT JOIN emp` | 6 | HR with NULL employee |
| `FULL JOIN` | 7 | HR **and** Omar (no FULL JOIN in MySQL: union LEFT and RIGHT) |
| `CROSS JOIN` | 18 | 6 × 3 |
| **Self join** | | employee joined to manager in the same table |
| **Semi join** (`EXISTS`) | | rows in A with a match, never duplicated |
| **Anti join** (`NOT EXISTS`) | | rows in A without a match |

### The ON vs WHERE gotcha
```sql
SELECT d.name, e.name FROM dept d
LEFT JOIN emp e ON e.dept_id = d.id AND e.salary > 100;     -- filter in ON

SELECT d.name, e.name FROM dept d
LEFT JOIN emp e ON e.dept_id = d.id WHERE e.salary > 100;   -- filter in WHERE
```
```text
ON:     Eng|Asha   Sales|NULL   HR|NULL        all departments kept
WHERE:  Eng|Asha                               NULL > 100 is unknown, so row dropped
```

### Self join
```sql
SELECT e.name, m.name AS manager FROM emp e JOIN emp m ON m.id = e.manager_id ORDER BY e.id;
```
```text
Ravi|Asha   Priya|Asha   Neha|Asha   Sam|Neha   Omar|Asha
```
**Join algorithms:** **nested loop** (small outer, indexed inner) · **hash join** (big unsorted sets, equality) · **merge join** (both sides sorted).

Gotchas
- Missing `ON`: syntax error in PostgreSQL, **silent cross join** in SQLite/MySQL.
- Joining **two one-to-many tables** at once multiplies rows (**fan-out**) and inflates `SUM`. Aggregate first, then join.
- Ambiguous column: qualify it, `e.id`.

## 4. Aggregation and GROUP BY 🔥 <a id="s4"></a>
```sql
SELECT d.name, COUNT(*) AS stars, COUNT(e.id) AS ids, SUM(e.salary) AS total
FROM dept d LEFT JOIN emp e ON e.dept_id = d.id
GROUP BY d.id, d.name ORDER BY d.id;
```
```text
Eng|3|3|300
Sales|2|2|130
HR|1|0|NULL      ◄── COUNT(*) counted the NULL-padded row
```

| Rule | Detail |
|---|---|
| Select list | every non-aggregated column must be in `GROUP BY` (or depend on the grouped key) |
| NULLs | all NULLs form **one group** |
| `AVG(col)` | ignores NULL rows, so it isn't `SUM / COUNT(*)` |
| `COUNT(DISTINCT x)` | unique non-NULL values |
| `HAVING` | can use aggregates, `WHERE` can't |
| Conditional count | `SUM(CASE WHEN … THEN 1 ELSE 0 END)`, or `COUNT(*) FILTER (WHERE …)` in PostgreSQL/SQLite |

- `SELECT name, COUNT(*) FROM emp` is an **error** in PostgreSQL and default MySQL, but **SQLite runs it** and returns an arbitrary name.

| Set operator | Effect |
|---|---|
| `UNION` | combine, **remove duplicates** (extra work) |
| `UNION ALL` | combine, keep duplicates. Prefer when duplicates are fine |
| `INTERSECT` / `EXCEPT` | in both / in first only (Oracle: `MINUS`) |

## 5. Subqueries and CTEs ⭐ <a id="s5"></a>
Kinds: **scalar** (one value), **list** (`IN`), **derived table** (`FROM (…) t`), **CTE** (`WITH x AS`), **correlated** (logically re-run per outer row).

```sql
-- Earn above own department's average
SELECT e.name FROM emp e
WHERE salary > (SELECT AVG(salary) FROM emp x WHERE x.dept_id = e.dept_id);
```
```text
Asha
Neha
```

### Recursive CTE: org chart
```sql
WITH RECURSIVE chain AS (
  SELECT id, name, 1 AS lvl FROM emp WHERE manager_id IS NULL      -- anchor
  UNION ALL
  SELECT e.id, e.name, c.lvl + 1 FROM emp e JOIN chain c ON e.manager_id = c.id  -- repeat
)
SELECT lvl, name FROM chain ORDER BY lvl, id;
```
```text
1|Asha   2|Ravi   2|Priya   2|Neha   2|Omar   3|Sam
```
- SQL Server omits the word `RECURSIVE`.
- PostgreSQL 12+ **inlines** a single-use CTE. Older versions always materialized it.
- `EXISTS` stops at the first match. `IN` reads well for a short list. Modern optimizers often plan them alike.

### NOT IN vs NOT EXISTS
```sql
SELECT name FROM dept WHERE id NOT IN (SELECT dept_id FROM emp);                          -- no rows!
SELECT name FROM dept d WHERE NOT EXISTS (SELECT 1 FROM emp e WHERE e.dept_id = d.id);    -- HR
```
Omar's NULL `dept_id` poisons `NOT IN`.

## 6. Window functions 🔥 <a id="s6"></a>
A window function computes **across related rows without collapsing them**.
```text
 fn(...) OVER ( PARTITION BY dept_id     ORDER BY salary DESC     ROWS … )
                restart per group        order inside group       frame
```

```sql
SELECT name, salary,
  ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS rn,
  RANK()       OVER (ORDER BY salary DESC)     AS rk,
  DENSE_RANK() OVER (ORDER BY salary DESC)     AS dr,
  LAG(salary)  OVER (ORDER BY salary DESC, id) AS prev
FROM emp ORDER BY rn;
```
```text
name  salary  rn  rk  dr  prev
Asha  120     1   1   1   NULL
Ravi  90      2   2   2   120
Priya 90      3   2   2   90
Neha  70      4   4   3   90
Sam   60      5   5   4   70
Omar  50      6   6   5   60
```

| Function | Use |
|---|---|
| `ROW_NUMBER` | dedupe, exactly one row per group |
| `DENSE_RANK` | Nth highest with ties |
| `LAG` / `LEAD` | compare with previous / next row |
| `SUM() OVER (ORDER BY …)` | running total |
| `SUM() OVER ()` | grand total beside each row, for percentages |
| `NTILE(4)` | quartiles |
| `FIRST_VALUE` / `LAST_VALUE` | watch the default frame for `LAST_VALUE` |

### ROWS vs RANGE
Table `sales(day, amount)`: Jan 1 = 100, Jan 2 = 50, Jan 3 = 30 and 70.
```sql
SELECT day, amount,
  SUM(amount) OVER (ORDER BY day)                                  AS range_total,
  SUM(amount) OVER (ORDER BY day, amount ROWS UNBOUNDED PRECEDING) AS rows_total
FROM sales ORDER BY day, amount;
```
```text
2026-01-01|100|100|100
2026-01-02| 50|150|150
2026-01-03| 30|250|180   ◄── RANGE (the default) adds all ties at once
2026-01-03| 70|250|250
```
- Windows run **after** HAVING, so you can't filter them in `WHERE`. Wrap in a subquery or CTE. (`QUALIFY` exists in Snowflake, BigQuery and DuckDB.)

## 7. Keys, constraints, relationships 🔥 <a id="s7"></a>
| Key | Meaning |
|---|---|
| **Primary** | chosen row identifier: unique, not null, one per table |
| **Candidate** | any minimal unique column set |
| **Composite** | key of several columns |
| **Foreign** | points to a primary or unique key elsewhere |
| **Surrogate** | generated id (auto increment, UUID) |
| **Natural** | real-world value (email). Can change, so risky |

Constraints: `NOT NULL`, `CHECK`, `DEFAULT`, `REFERENCES` (no orphans), `UNIQUE` (many NULLs allowed in PostgreSQL, MySQL, SQLite; one in SQL Server).
`ON DELETE`: `CASCADE` (delete children), `SET NULL`, `RESTRICT`/`NO ACTION` (block).

**SQLite doesn't enforce foreign keys until `PRAGMA foreign_keys = ON`**, per connection. Verified: an orphan insert succeeds with it off.

One-to-many: FK on the many side. One-to-one: FK + `UNIQUE`. Many-to-many: **junction table** with two FKs, usually a composite PK.
```text
 students 1 ──< enrollments >── 1 courses       PK(student_id, course_id)
```

Ids: **auto increment** is small and ordered but guessable. **UUID v4** is random, so inserts hit random B-tree pages. **UUID v7** is time ordered, which fixes that.

## 8. Normalization 🔥 <a id="s8"></a>
**Normalization** stores each fact **once**. It prevents three anomalies:

**Update** anomaly: change one fact in many rows. **Insert**: can't add a customer without an order. **Delete**: last order gone, customer gone.

| Form | Rule | Broken by |
|---|---|---|
| **1NF** | atomic values, no repeating groups | `phones = '98…, 91…'` |
| **2NF** | 1NF + no **partial** dependency on part of a composite key | `(order_id, product_id) → product_name` |
| **3NF** | 2NF + no **transitive** dependency | `order → customer_id → customer_city` |
| **BCNF** | every determinant is a candidate key | overlapping candidate keys |

- A table with a single-column key that is in 1NF is automatically in 2NF.
- **Denormalize** on purpose when a measured read is too slow: cached counts, copied names, summary tables. Cost: you must keep copies in sync.
- A price on an order line is **not** a duplicate. It's a historical fact: the price at the time.
- **OLTP** (many small writes) → normalized. **OLAP** (big scans) → **star schema**: fact table + dimension tables, often columnar.

## 9. Indexes 🔥 <a id="s9"></a>
An **index** is a separate sorted structure that points to rows. Without it: full scan, O(n). With a B-tree: O(log n).
```text
                 [ 50 | 100 ]                    root
                /      |     \
        [10|30]     [60|80]    [120|150]         internal: only routing keys
        /  |  \      ...          ...
     leaf ⇄ leaf ⇄ leaf ⇄ leaf ⇄ leaf            leaves: keys + row pointers, linked
     └───── range scan walks sideways ─────►
```
Most engines use a **B+ tree**: values only in leaves, leaves linked. High fan-out means 3-4 levels for many millions of rows, so few page reads.

Types: **B-tree** (`=`, ranges, prefix, sort) · **hash** (`=` only) · **GIN** (full text, arrays, JSON) · **GiST** (geo, ranges) · **bitmap** (few values, warehouses) · **BRIN** (huge, time-ordered).

| Variant | Meaning |
|---|---|
| **Unique** | also enforces no duplicates |
| **Composite** | several columns, order matters |
| **Covering** | contains all needed columns (`INCLUDE` in PostgreSQL 11+/SQL Server) |
| **Partial / filtered** | only rows matching a condition, `WHERE active` |
| **Expression** | index on `LOWER(email)` |
| **Clustered** | table rows stored in index order. InnoDB PK is clustered, **one per table** |
| **Secondary** | InnoDB stores the **PK** in it, so a lookup may take two tree walks |

PostgreSQL tables are **heaps**: all indexes are secondary.

### Composite index: leftmost prefix
Index `ix(customer_id, status, created)`, tested on SQLite:

| Query filter | Index use |
|---|---|
| `customer_id = 5` | ✅ 1 column |
| `customer_id = 5 AND status = 'paid'` | ✅ 2 columns |
| `customer_id = 5 AND created = …` | ⚠️ only `customer_id` seeks, `status` is skipped |
| `status = 'paid'` | ❌ table scan |
| `customer_id = 5 AND status = 'paid' ORDER BY created` | ✅ and **no sort step** |
| `customer_id = 5 ORDER BY amount` | seek, then a **temp sort** |
| select only indexed columns | ✅ **covering** |

Think of a phone book sorted by (last name, first name). Some engines can **skip scan** a low-cardinality first column (Oracle, MySQL 8.0.13+, PostgreSQL 18), but don't design for it.

### When an index is ignored
| Cause | Fix |
|---|---|
| `LOWER(name) = 'x'` | expression index |
| `LIKE '%x'` | trigram / full-text index |
| `LIKE 'x%'` | fine, **if** collation matches. SQLite needs a `NOCASE` index; PostgreSQL needs C collation or `text_pattern_ops` |
| type mismatch (`varchar_col = 123`) | pass the right type |
| low selectivity (returns 60% of rows) | scan is genuinely cheaper |
| `OR` across columns | index both, or `UNION` |
| stale statistics | `ANALYZE` |

**Cost:** every write updates every affected index, plus disk and cache space. **Index** FKs, frequent filters, join and sort columns. PostgreSQL does **not** auto-index foreign keys; InnoDB does.

## 10. EXPLAIN and slow queries ⭐ <a id="s10"></a>
Commands: SQLite `EXPLAIN QUERY PLAN` · PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)` (**ANALYZE really runs the query**) · MySQL `EXPLAIN ANALYZE` (8.0.18+).

| You see | Meaning |
|---|---|
| `SCAN` / `Seq Scan` / `type: ALL` | full table read |
| `SCAN … USING COVERING INDEX` | reads the **whole index**, still not a seek |
| `SEARCH` / `Index Scan` / `ref` | seek |
| `Index Only Scan` / `Using index` | covering |
| `Bitmap Heap Scan` | gathers many row pointers, then reads pages in order |
| `TEMP B-TREE` / `Sort` / `filesort` | sorting without an index |
| estimated rows ≠ actual | stale statistics, bad plan |

**Slow query routine:** find it (slow log, `pg_stat_statements`) → EXPLAIN ANALYZE → check scans, estimates, sorts → index or rewrite → select fewer columns → measure again → only then cache or denormalize.

## 11. Pagination ⭐ <a id="s11"></a>
| | Offset | Keyset (cursor) |
|---|---|---|
| SQL | `ORDER BY salary DESC, id DESC LIMIT 2 OFFSET 10000` | `WHERE (salary, id) < (90, 3) ORDER BY salary DESC, id DESC LIMIT 2` |
| Deep pages | slow: reads and throws away 10,000 rows | fast: index seek |
| Inserts while paging | rows skip or repeat | stable |
| Jump to page 57 | yes | no |

```sql
SELECT name, id FROM emp WHERE (salary, id) < (90, 3) ORDER BY salary DESC, id DESC LIMIT 2;
```
```text
Ravi|2
Neha|4
```
Row-value comparison works in PostgreSQL, MySQL, SQLite. SQL Server needs `salary < 90 OR (salary = 90 AND id < 3)`. SQL Server limits with `TOP` or `OFFSET … FETCH`.

## 12. Transactions and ACID 🔥 <a id="s12"></a>
A **transaction** is a group of statements that all commit or all roll back.

| Letter | Promise | Mechanism |
|---|---|---|
| **Atomicity** | all or nothing | undo log / old row versions |
| **Consistency** | constraints hold before and after | constraints + correct app logic |
| **Isolation** | concurrent work doesn't interfere | locks, MVCC |
| **Durability** | committed survives a crash | **WAL / redo log** flushed before commit returns |

```sql
CREATE TABLE acc (id INTEGER PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance >= 0));
-- balances: 5000 and 2000
BEGIN;
UPDATE acc SET balance = balance + 9000 WHERE id = 2;
UPDATE acc SET balance = balance - 9000 WHERE id = 1;   -- CHECK fails
ROLLBACK;
SELECT * FROM acc;
```
```text
1|5000
2|2000      ◄── the first update was undone too
```
- After an error: **PostgreSQL** aborts the whole transaction until `ROLLBACK`. MySQL and SQLite usually undo just that statement, so **you** must roll back.
- **Autocommit**: without `BEGIN`, each statement is its own transaction.
- `SAVEPOINT s; … ROLLBACK TO s;` undoes part of a transaction.
- Uncommitted work is rolled back when the connection drops.
- Don't call external APIs inside a transaction: it holds locks and the call can't be rolled back.

## 13. Isolation levels and MVCC 🔥 <a id="s13"></a>
| Anomaly | What happens |
|---|---|
| **Dirty read** | read uncommitted data that later rolls back |
| **Non-repeatable read** | same row read twice, value changed |
| **Phantom** | same query twice, new rows appear |
| **Lost update** | two read-modify-writes, one overwritten |
| **Write skew** | two transactions read the same set, write different rows, together break a rule |

| Standard level | Dirty | Non-repeatable | Phantom |
|---|---|---|---|
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible |
| Serializable | no | no | no |

| Engine | Default | Real behaviour |
|---|---|---|
| PostgreSQL | read committed | read uncommitted acts as read committed. Repeatable read = **snapshot isolation**: no phantoms, but **write skew** possible. Conflicts fail with `40001`, so retry |
| MySQL InnoDB | repeatable read | plain reads use a snapshot. Locking reads use **next-key locks** against phantoms |
| SQL Server | read committed | lock based unless RCSI is on |
| Oracle | read committed | snapshot based |
| SQLite | serializable | one writer at a time |

```text
 Write skew: rule "at least one doctor on call", A and B both on call
 T1: count on call = 2 → set A off ┐ different rows, so no row conflict
 T2: count on call = 2 → set B off ┘ both commit → nobody on call ✗
 Fix: serializable, or lock the rows read (SELECT … FOR UPDATE)
```
**MVCC** (multi-version concurrency control): an update makes a new row version, and each reader sees versions valid for its snapshot. **Readers don't block writers and writers don't block readers.** Cost: old versions need cleanup (PostgreSQL **VACUUM**, InnoDB undo purge). Long transactions stop cleanup and cause **bloat**.

## 14. Locks and deadlocks 🔥 <a id="s14"></a>
**Shared** lock: other readers allowed. **Exclusive**: no conflicting lock allowed. Granularity: row, page, table. **Gap / next-key** blocks inserts into a range. **Advisory** = app-defined.

| | Pessimistic | Optimistic |
|---|---|---|
| Idea | lock first | check at write |
| How | `SELECT … FOR UPDATE` | `version` column |
| Best when | conflicts are common | conflicts are rare |
| Cost | waiting, deadlocks | retries |

```sql
-- Optimistic: 0 rows updated means someone else won, so reload and retry
UPDATE product SET qty = 4, version = 8 WHERE id = 1 AND version = 7;
-- Often simplest: one atomic statement with a guard
UPDATE product SET qty = qty - 1 WHERE id = 1 AND qty >= 1;
-- Job queue (PostgreSQL 9.5+, MySQL 8+; not SQLite)
SELECT id FROM jobs WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```
```text
 Deadlock:   T1 holds row 1, wants row 2
             T2 holds row 2, wants row 1      → DB kills one victim, which must retry
```
Prevent: same lock order everywhere, short transactions, right indexes (a scan locks more rows in InnoDB), retry with backoff.

## 15. N+1 and ORMs 🔥 <a id="s15"></a>
```text
 N+1:   1 query → 100 customers,  then 100 queries → orders for each   = 101 round trips
 Fix:   1 join,  or  2 queries with  WHERE customer_id IN (…)
```
An **ORM** maps tables to objects (Prisma, SQLAlchemy, Hibernate). You gain speed of writing, types and migrations. You pay with hidden queries and sometimes poor SQL.

Prisma: `String?` = nullable, `orders Order[]` = relation and **not** a column, `@relation` = FK constraint, `include` = load related rows,
`findUnique` needs a unique field, `migrate dev` = versioned migrations, `db push` = no migration files (used for MongoDB).

- Relations aren't loaded unless you ask with `include`/`select`.
- Keep **one** client per process. Next.js hot reload can leak connections: cache it on `globalThis`.
- **Prisma 7** changed setup: new `prisma-client` generator, URL in `prisma.config.ts`, driver adapters. `schema.prisma` URL plus `prisma-client-js` is the older style.

**Safe migration (expand → migrate → contract):** add nullable column → deploy code writing both → backfill in batches → switch reads → drop the old column. In PostgreSQL build indexes with `CREATE INDEX CONCURRENTLY`.

## 16. SQL injection 🔥 <a id="s16"></a>
Injection = **user input becomes SQL code**.
```python
name = "x' OR '1'='1"
db.execute(f"SELECT name FROM users WHERE name = '{name}'")      # ❌ returns every user
db.execute("SELECT name FROM users WHERE name = ?", (name,))     # ✅ returns nothing
```
```text
[('ravi',), ('priya',)]
[]
```

Also: **allow-list** table/column names (they **can't** be parameters), least-privilege DB user, validated input. An ORM is safe until you use raw strings.

MongoDB has it too: `{ "password": { "$ne": null } }` as login JSON matches any user. Validate that inputs are strings and avoid `$where`.

## 17. Connection pooling ⭐ <a id="s17"></a>
Opening a connection costs TCP + TLS + auth, and in PostgreSQL a **process**. A **pool** keeps some open and lends them out.
- Size it **small**. Starting point: about `cores × 2 + disks`, then measure. Bigger pools often slow the DB.
- Needed connections ≈ **queries/s × seconds per query** (Little's law). 2000/s × 0.05 s = 100 in use.
- Total = instances × pool size. 20 pods × 20 = 400 can exceed `max_connections` (PostgreSQL default 100).
- **Serverless** opens too many: use PgBouncer, RDS Proxy, or an HTTP driver.
- PgBouncer **transaction mode** breaks session state (session `SET`, advisory locks, `LISTEN`).
- Always release on error, and set acquire and statement timeouts.

## 18. Replication, sharding, CAP ⭐ <a id="s18"></a>
Scale in this order: **query/index → bigger machine → cache → read replicas → partition → shard**.

| | Replication | Partitioning | Sharding |
|---|---|---|---|
| What | copies of the same data | split a table, **same server** | split across **servers** |
| Helps | reads, availability | pruning, cheap deletes | writes, storage |
| Pain | **lag**, failover | partition key choice | cross-shard joins, rebalancing |

**Async** replication is fast but can lose the last writes on failover. **Sync** is safer and slower. **Single leader** is simple, **multi-leader** has conflicts, **leaderless** uses quorum **R + W > N**.

**Read your own writes:** after a write, read from the primary for that user or wait for the replica position.

| Shard strategy | Good | Bad |
|---|---|---|
| **Range** | range queries | hot last shard with time keys |
| **Hash** | even spread | range queries scatter |
| **Directory** | flexible | lookup service is critical |
| **Geo / tenant** | locality | uneven tenants |

```text
 CAP: when the network splits you can keep only one
      C: refuse or wait, never stale      A: answer, maybe stale
 PACELC: if Partition → A or C,  Else → Latency or Consistency
```

**BASE** (basically available, soft state, eventual consistency) trades ACID-style correctness for availability and scale.
CAP's C (linearizable reads) is **not** ACID's C (constraints hold).
Cross-shard transactions: **2PC** (atomic but blocking) or **saga** (local steps + compensations).

## 19. MongoDB: documents and CRUD 🔥 <a id="s19"></a>
> MongoDB blocks in sections 19-24 are standard syntax, **not executed** here.

| SQL | MongoDB |
|---|---|
| table / row / column | collection / document / field |
| primary key | `_id` (auto **ObjectId**: 4-byte time + 5 random + 3 counter) |
| join | `$lookup`, or embed |
| schema | optional: **`$jsonSchema`** validator, or Mongoose in the app |

Stored as **BSON** (binary JSON with dates, ints, decimals). Limit 16 MB per document, 100 nesting levels.

| Want | Filter |
|---|---|
| range | `{ marks: { $gte: 70, $lte: 90 } }` |
| list | `{ city: { $in: ["Pune","Mumbai"] } }` |
| AND / OR | `{ a: 1, b: 2 }` / `{ $or: [{…},{…}] }` |
| text start | `{ name: { $regex: "^A" } }` (anchored and case-sensitive can use an index well) |
| field present | `{ email: { $exists: true } }` |
| same array element matches both | `{ results: { $elemMatch: { subject: "math", score: { $gt: 80 } } } }` |

| Update | Effect |
|---|---|
| `$set` / `$unset` | change or add / remove a field |
| `$inc` | **atomic** add. Safer than read-add-save |
| `$push` / `$addToSet` / `$pull` | append / append if missing / remove |
| `arr.$`, `arr.$[x]` + `arrayFilters` | matched element / all filtered elements |
| `{ upsert: true }` | insert when nothing matches |
| `replaceOne` | swaps the whole document (keeps `_id`) |
| `findOneAndUpdate` | atomic change that **returns** the document |

Gotchas
- `updateOne(filter, { marks: 90 })` **throws** ("update document requires atomic operators"). It doesn't replace. Use `replaceOne` to replace.
- `{ email: null }` matches **null and missing**. Add `$exists` or `{ $type: "null" }` to separate them.
- Types matter: `"85"` isn't matched by `{ $gt: 80 }`.
- `find()` returns a **lazy cursor**.
- Nested path needs quotes: `"address.city"`.
- `{ tags: { $gt: 5, $lt: 10 } }` on an array may be satisfied by **different elements**. Use `$elemMatch`.

## 20. MongoDB modelling 🔥 <a id="s20"></a>
**Rule: data read together is stored together.** Start from queries, not entities.

| Choose **embed** when | Choose **reference** when |
|---|---|
| read together | read alone |
| one-to-few, **bounded** | one-to-many that grows without limit |
| child belongs to one parent | shared by many parents |
| needs atomic update together | changes often on its own |

```js
// embed: address, order lines            // reference: comments of a viral post
{ _id: 1, name: "Ravi",                   { _id: 90, postId: 7, text: "hi" }
  address: { city: "Pune" } }             // index on postId
```

Patterns: **subset** (embed latest 10 reviews), **extended reference** (copy customer name), **bucket** (time-series per hour), **computed** (store totals), **outlier** (rare huge docs), **polymorphic** (`type` field).
Anti-patterns: **unbounded arrays**, one collection per user, needless normalization with many `$lookup`s, too many indexes.
A single-document write is always atomic, so a good model often removes the need for transactions.

## 21. Aggregation pipeline 🔥 <a id="s21"></a>
```text
 documents → $match → $group → $match → $sort → $limit → $project
             WHERE    GROUP BY  HAVING   ORDER BY LIMIT   SELECT
```

```js
db.students.aggregate([
  { $match: { marks: { $gte: 80 } } },
  { $group: { _id: "$city", total: { $sum: 1 }, avg: { $avg: "$marks" } } },
  { $sort: { total: -1 } }
]);
// Ravi Pune 85, Priya Mumbai 92, Akshay Pune 78, Neha Delhi 66, Sam Pune 90
```
```text
{ _id: "Pune",   total: 2, avg: 87.5 }
{ _id: "Mumbai", total: 1, avg: 92 }
```

| Stage | Does |
|---|---|
| `$lookup` | **left outer join**, result is an **array** |
| `$unwind` | one document per array item. Drops empty/missing unless `preserveNullAndEmptyArrays` |
| `$addFields` / `$set` | add fields |
| `$facet` | several pipelines at once (data + count) |
| `$setWindowFields` | window functions |
| `$graphLookup` | recursive lookup |
| `$merge` / `$out` | write results |

- `$match` and `$sort` **first** can use indexes. After `$group` they can't.
- `$sort` + `$limit` together keeps only top N in memory.
- A stage has a 100 MB memory limit before spilling. MongoDB 6.0+ allows disk use by default.

## 22. MongoDB indexes ⭐ <a id="s22"></a>
Types: single, **compound** (prefix rule), **multikey** (arrays, at most one array field per compound index), text (one per collection), wildcard,
**TTL** (auto-delete by date, **not instant**), hashed, 2dsphere, partial, sparse, unique.

**ESR rule:** **E**quality fields first, then **S**ort, then **R**ange.
```js
db.orders.find({ customerId: 5, amount: { $gt: 100 } }).sort({ created: -1 });
db.orders.createIndex({ customerId: 1, created: -1, amount: 1 });   // E, S, R
```
`explain("executionStats")`: want **IXSCAN**, not **COLLSCAN**, with `totalDocsExamined` close to `nReturned`. A **SORT** stage is an in-memory sort. `totalDocsExamined: 0` means a covered query.

## 23. Replica sets and transactions ⭐ <a id="s23"></a>
```text
        writes
 client ─────► PRIMARY ──oplog──► SECONDARY
                  └──────oplog──► SECONDARY
 primary dies → majority elects a new one (usually ~10-12 s)
```
- Use an **odd number of voting members**. Max 50 members, 7 voting. The **oplog** is an idempotent, capped operation log.

| Setting | Options |
|---|---|
| **Write concern** | `w: 1`, `w: "majority"` (implicit default since 5.0 in most setups), `j: true` journal |
| **Read concern** | `local` (default), `majority`, `linearizable`, `snapshot` |
| **Read preference** | `primary` (default), `secondary`, `nearest`… |

- `w:1` writes can be **rolled back** after failover. `majority` writes survive it.
- Reading secondaries may be **stale**.
- Multi-document transactions: replica sets 4.0+, sharded 4.2+. Default 60 s limit. Use `session.withTransaction` so transient errors retry. A standalone server can't run them.
- **Change streams** let apps react to changes. They need a replica set.

## 24. MongoDB sharding ⭐ <a id="s24"></a>
```text
 app → mongos (router) → config servers (metadata)
            ├── shard A (replica set)
            ├── shard B (replica set)
            └── shard C (replica set)
```

Good shard key: **high cardinality** (many chunks), **low frequency** (no giant value), **not monotonic** (else the last shard is hot), **in most queries** (targeted, not **scatter-gather**).
- Ranged = good range queries. Hashed = even inserts. Compound `{ tenantId: 1, _id: 1 }` often balances both.
- A **jumbo chunk** can't split because one key value is too common.
- Keys can be refined (4.4+) or **resharded** (5.0+), but it's expensive. Choose well first.

## 25. SQL vs NoSQL 🔥 <a id="s25"></a>
| Type | Example | Best for |
|---|---|---|
| Relational | PostgreSQL, MySQL | relations, transactions, ad-hoc queries |
| Document | MongoDB | nested objects, varied shape |
| Key-value | Redis, DynamoDB | lookups, cache, sessions |
| Wide column | Cassandra, HBase | huge write volume, known queries |
| Graph | Neo4j | many-hop relations |
| Search | Elasticsearch | full text, logs |
| Vector | pgvector, Pinecone | similarity search |
| Columnar | ClickHouse, BigQuery | analytics |

| | SQL | MongoDB |
|---|---|---|
| Schema | enforced up front | flexible, optional validation |
| Joins | strong | `$lookup`, used sparingly |
| Transactions | everywhere | supported, but prefer single-document |
| Scale out | replicas; sharding harder | built-in sharding |
| Query planning | model data, then query | model **for** queries |

**Interview answer:** start from the access pattern. Default to PostgreSQL for related data with transactions (it also does JSONB). Pick a document store when whole aggregates are read and written together and shape varies.

## 🧩 Output / coding questions <a id="code"></a>
Questions 1-12 were run on SQLite with the sample data.

**1. Second highest salary (NULL-safe)**
```sql
SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);
```
Result `90`. Aggregates return NULL, not zero rows, when there is no second value.

**2. Nth highest (N = 2) with ties**
```sql
SELECT DISTINCT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) r FROM emp) t WHERE r = 2;
```
Result `90`. `DENSE_RANK` leaves no gaps. Alternative: `SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 2` gives the 3rd, `70`.

**3. Top earner per department**
```sql
SELECT d.name, t.name, t.salary FROM (
  SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) r FROM emp e) t
JOIN dept d ON d.id = t.dept_id WHERE r = 1;
```
Result `Eng|Asha|120`, `Sales|Neha|70`. Rank per partition, filter outside.

**4. Find duplicates, then delete keeping the lowest id.** `users`: 1 a@x, 2 b@x, 3 a@x, 4 a@x
```sql
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;          -- a@x.com|3
DELETE FROM users WHERE id NOT IN (SELECT MIN(id) FROM users GROUP BY email);  -- leaves 1 and 2
```
MySQL rejects selecting from the table being deleted: wrap the subquery in a derived table. Then add `UNIQUE(email)`.

**5. Running total per day**
```sql
SELECT day, SUM(amount), SUM(SUM(amount)) OVER (ORDER BY day) FROM sales GROUP BY day;
```
Result `100|100`, `50|150`, `100|250`. Group first, then window over the groups.

**6. Employees earning more than their manager**
```sql
SELECT e.name FROM emp e JOIN emp m ON m.id = e.manager_id WHERE e.salary > m.salary;
```
No rows here. Self join, inner, because the top boss has no manager.

**7. Departments with no employees**
```sql
SELECT d.name FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.id IS NULL;
```
Result `HR`. Anti join. Test a column that can't be NULL in a real match.

**8. Pivot with CASE**
```sql
SELECT SUM(CASE WHEN dept_id = 1 THEN 1 ELSE 0 END) eng,
       SUM(CASE WHEN dept_id = 2 THEN 1 ELSE 0 END) sales,
       SUM(CASE WHEN dept_id IS NULL THEN 1 ELSE 0 END) none FROM emp;
```
Result `3|2|1`. Conditional aggregation.

**9. Three or more consecutive login days (gaps and islands).** User 1: Jan 1,2,3,7. User 2: Jan 1,3
```sql
-- SQLite date math. PostgreSQL: day::date - ROW_NUMBER() OVER (…)::int
SELECT user_id, MIN(day), MAX(day), COUNT(*) FROM (
  SELECT user_id, day,
    date(day, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) || ' days') g
  FROM login) t
GROUP BY user_id, g HAVING COUNT(*) >= 3;
```
Result `1|2026-01-01|2026-01-03|3`. Date minus row number is constant inside a streak.

**10. Median salary**
```sql
SELECT AVG(salary) FROM (
  SELECT salary, ROW_NUMBER() OVER (ORDER BY salary) rn, COUNT(*) OVER () n FROM emp) t
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
```
Result `80.0`, the mean of 70 and 90. Integer division picks one or two middle rows (use `DIV` in MySQL).

**11. Swap two values in one statement**
```sql
UPDATE emp SET salary = CASE WHEN salary = 90 THEN 120 WHEN salary = 120 THEN 90 ELSE salary END;
```
Asha becomes 90, Ravi and Priya 120. The whole update sees the old values.

**12. What prints?** `SELECT COUNT(*), COUNT(manager_id), COUNT(DISTINCT dept_id), AVG(dept_id) FROM emp;`
Result `6|5|2|1.4`. NULLs skipped: 7 / 5 = 1.4. PostgreSQL prints 1.4 with more digits.

**13. Mongo: join orders to customers** (not run)
```js
db.customers.aggregate([
  { $lookup: { from: "orders", localField: "_id", foreignField: "customerId", as: "orders" } },
  { $match: { orders: { $size: 0 } } }       // customers with no orders
]);
```
`$lookup` is a left join, so unmatched customers have an empty array. Index `orders.customerId`.

## 🎯 Interview Q&A <a id="qa"></a>
### Basic
1. **Primary key vs unique key?** Both prevent duplicates. A table has one primary key and it can't be NULL, while it may have many unique keys and those usually allow NULLs.
2. **What is a foreign key for?** It guarantees a child row points to a real parent. It also defines what happens on delete.
3. **WHERE vs HAVING?** WHERE filters rows before grouping. HAVING filters groups after, so it can use aggregates.
4. **DELETE vs TRUNCATE vs DROP?** DELETE removes chosen rows, TRUNCATE empties the table fast, DROP removes the table itself.
5. **UNION vs UNION ALL?** UNION removes duplicates, which needs a sort or hash. UNION ALL keeps everything and is faster.
6. **INNER vs LEFT JOIN?** INNER keeps only matches. LEFT keeps every left row and fills NULLs where nothing matches.
7. **Why does `= NULL` find nothing?** NULL means unknown, so the comparison is unknown too. Use IS NULL.
8. **How do you store money?** As DECIMAL or integer minor units such as paise. Floats can't represent 0.1 exactly.
9. **How do you model many-to-many?** With a junction table holding both foreign keys, with a composite primary key.

### Intermediate
10. **What is an index, and its cost?** A sorted structure that lets the engine seek instead of scan. It costs disk and slows every write that touches it.
11. **Why B-tree and not hash?** A B-tree also serves ranges, prefixes and sorting. A hash only serves equality.
12. **Explain leftmost prefix.** An index on (a,b,c) is sorted by a, then b, then c. Without a filter on a, the b values are scattered, so it can't seek.
13. **What is a covering index?** One that holds every column the query needs. The engine answers from the index and skips the table.
14. **Clustered vs non-clustered?** Clustered stores the rows themselves in key order, so there's one. Non-clustered stores keys plus a pointer.
15. **Why isn't my index used?** Usually a function on the column, a leading wildcard, a type mismatch, low selectivity or stale stats. I check EXPLAIN first.
16. **RANK vs DENSE_RANK vs ROW_NUMBER?** ROW_NUMBER is always unique. RANK leaves gaps after ties, DENSE_RANK doesn't.
17. **GROUP BY vs window function?** GROUP BY returns one row per group. A window keeps every row and adds the computed value.
18. **CTE vs subquery vs temp table?** A CTE is readable and can recurse. A temp table is stored for the session, can be indexed, and is better when reused many times.
19. **Explain 1NF, 2NF, 3NF.** Atomic values, then no dependency on part of a composite key, then no dependency on another non-key column.
20. **When do you denormalize?** When a measured read path is too slow after indexing, and I have a plan to keep copies in sync.
21. **Explain ACID.** All or nothing, rules stay valid, concurrent transactions don't corrupt each other, and committed data survives a crash.
22. **How is durability implemented?** The change goes to a write-ahead log flushed to disk before commit returns. On restart the log is replayed.
23. **What is N+1?** One query for a list and then one per item. I fix it with eager loading, a join, or a batched IN.
24. **How do you stop SQL injection?** Parameterized queries, so input is never parsed as SQL. I allow-list dynamic column names and use a low-privilege user.
25. **Why pool connections?** Opening them is expensive and the database can hold only so many. A small pool reuses them and creates backpressure.
26. **Offset vs keyset pagination?** Offset reads and discards rows, so deep pages are slow and can shift. Keyset seeks after the last seen key.

### Advanced
27. **Explain isolation levels.** Read committed stops dirty reads, repeatable read also stops changed rows, serializable behaves like one at a time. Higher levels cost more waiting or retries.
28. **Snapshot isolation vs serializable?** A snapshot gives a stable view but allows write skew. Serializable detects or blocks that too.
29. **What is MVCC?** The engine keeps several row versions and each transaction reads its snapshot. Readers and writers don't block each other, but old versions must be cleaned.
30. **How do you prevent a lost update?** Use one atomic UPDATE, SELECT FOR UPDATE, or a version column with retry.
31. **Optimistic or pessimistic locking?** Optimistic when conflicts are rare, such as editing a profile. Pessimistic when they are common, such as the last seat.
32. **How do you handle deadlocks?** Lock in one order, keep transactions short, index the filters, and retry the victim.
33. **Walk through a slow query fix.** Find it, EXPLAIN ANALYZE it, compare estimated and actual rows, then index or rewrite and measure again.
34. **Replication vs sharding?** Replication copies all data for reads and failover. Sharding splits data for write and storage capacity.
35. **What is replication lag, and its fix?** Replicas are behind the primary, so a user may not see their own write. I route that user's reads to the primary for a short time.
36. **Saga vs two-phase commit?** 2PC gives atomic commit but participants block if the coordinator dies. A saga uses local transactions and compensating actions, so it's only eventually consistent.
37. **How do you change a big table with no downtime?** Expand, backfill in batches, switch, contract. I build indexes online and keep old and new code compatible.

### MongoDB
38. **Embed or reference?** Embed when it is bounded and read together. Reference when it grows without limit or is shared.
39. **Explain ESR.** In a compound index put equality fields first, then sort fields, then range fields. The sort can then come from the index.
40. **How does failover work?** Secondaries notice a missing primary, hold an election, and a majority picks a new one. Retryable writes cover most of the gap.
41. **Write concern vs read concern?** Write concern says how many members must confirm a write. Read concern says how committed the returned data must be.
42. **What makes a good shard key?** High cardinality, even frequency, not monotonic, and present in common queries.
43. **Does MongoDB support ACID?** Single-document writes always were atomic. Multi-document transactions exist since 4.0 on replica sets and 4.2 on sharded clusters.
44. **SQL or NoSQL for an e-commerce app?** SQL for orders, payments and stock because they need relations and transactions. A document store or search engine can serve the varied product catalog.

## ⚠️ Traps <a id="traps"></a>
| Wrong belief | Truth |
|---|---|
| NULL equals NULL | unknown. Use `IS NULL` or `IS NOT DISTINCT FROM` |
| `NOT IN` is safe | one NULL in the list returns nothing |
| LEFT JOIN always keeps left rows | a WHERE on the right table drops them |
| `COUNT(col)` = `COUNT(*)` | it skips NULLs |
| `SELECT name, COUNT(*)` always fails | SQLite allows it, with an arbitrary name |
| foreign keys are always enforced | off by default in SQLite, per connection |
| foreign keys are auto-indexed | InnoDB yes, PostgreSQL no |
| `LIKE 'x%'` always uses an index | depends on collation and engine |
| repeatable read always shows phantoms | PostgreSQL's doesn't; InnoDB mostly prevents them |
| serializable = run one by one | it only **behaves** that way, and may ask you to retry |
| CAP means pick any two | partitions happen, so you choose C or A during one |
| CAP C = ACID C | linearizability vs valid constraints |
| replicas are backups | a bad DELETE replicates too |
| ORM makes injection impossible | raw string queries still inject |
| Mongo `updateOne` with a plain object replaces | it **throws** |
| Mongo `{ x: null }` finds only nulls | also finds missing fields |
| TTL deletes at the exact second | background task, can be late |
| NoSQL is faster than SQL | depends on the access pattern and model |

## ✅ Last-5-minutes checklist <a id="check"></a>
Can you explain, in under a minute each:
- [ ] Logical query order and why an alias fails in WHERE? · ON vs WHERE in a LEFT JOIN?
- [ ] NOT IN vs NOT EXISTS with NULL? · Nth highest salary, two ways?
- [ ] ROW_NUMBER, RANK, DENSE_RANK on ties? · Running total, and ROWS vs RANGE?
- [ ] The three anomalies and 1NF to 3NF? · B-tree, leftmost prefix, covering index?
- [ ] Five reasons an index is ignored? · How to read a query plan?
- [ ] ACID, plus the WAL? · The isolation table and one engine's default?
- [ ] Write skew and MVCC? · Lost update: three fixes?
- [ ] Deadlock: cause and prevention? · N+1 and injection, with fixes?
- [ ] Pool sizing? · Replication vs partitioning vs sharding?
- [ ] CAP and PACELC without "pick two"? · Embed vs reference, ESR, shard key rules?
- [ ] Write concern vs read concern? · When you'd pick SQL and when MongoDB?
