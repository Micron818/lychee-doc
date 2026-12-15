# MRP 大批量落库

> 编写日期：2026-12-11  
> 状态：已实现。  
> 净算、解释快照的内容和生命周期不变，见 [03-explainability.md](./03-explainability.md)。本文只改这几张表的主键怎么取、INSERT 怎么成批送出。

一次再生运算会插入大量 `mrp_results`、`order_peggings`，以及四张解释表。现在每一行都是一次数据库往返。`jdbc.batch_size: 50` 已经配上，但这几张表用 `GenerationType.IDENTITY`，Hibernate 必须立刻 `INSERT ... RETURNING id` 才能拿到主键，因此不会把插入放进 JDBC batch。

---

## 1. 现在的写入

`MrpCalculationEngine.calculateMrp` 包在一个 `REQUIRES_NEW` 事务里。每个物料净算完：

1. `mrpResultRepository.saveAll(resultsToSave)`。下层展开、追溯和解释行都要用刚生成的 `mrp_results.id`。
2. `orderPeggingRepository.saveAll(merged)`。追溯行插入后，引擎不再读它的 id。
3. `detachLoadedEntities()`：`flush()` 然后 `clear()`，避免下一个物料脏检查这批实体。

解释在整次运算结束后由 `persistExplanation` 一次写出。`saveInBatches` 按 50 行调用 `saveAll`，每批之后 `flush()` + `clear()`。这只限制持久化上下文的大小。IDENTITY 下，50 行仍是 50 次 INSERT。把批大小调大不会减少往返。

结果和追溯是每个物料各写一次。多数物料只有几行建议和追溯，一次 `flush` 凑不满 50 行，往返仍按物料计。能凑满 50 行再发包的，是四张解释表，以及单个物料自己超过 50 行的结果或追溯。

四张解释表插入之后，引擎不读它们的 id。`mrp_result_id`、`parent_mrp_result_id` 是逻辑列，解释表不建指向 `mrp_results` 的外键。`order_peggings` 也不建指向 `mrp_results` 的外键。

相关配置在 `lychee-erp/src/main/resources/application.yaml`：

```yaml
hibernate:
  jdbc.batch_size: 50
  order_updates: true
  order_inserts: true
```

主键都是 `bigserial` / `nextval(...)`，序列 `INCREMENT BY 1`。应用 `ddl-auto` 为 `none`，Hibernate 不会自己改序列。

---

## 2. 范围

| 纳入 | 不纳入 |
|---|---|
| 六张表的主键从 IDENTITY 改为 SEQUENCE，步长 50，与序列 `INCREMENT` 一致 | 其他仍用 IDENTITY 的表 |
| 让现有 `saveAll` / `saveInBatches` 真正发出 JDBC batch | 改为 `JdbcTemplate` 多值 INSERT 或 PostgreSQL `COPY` |
| `mrp_results`、`order_peggings` 也按 50 行 `flush` + `clear` | 拆开 MRP 事务、按物料提前提交解释 |
| 序列拨到当前最大 id 之上再改步长 | 改列类型、删列默认值、改 `CACHE` |
| 运行用的 JDBC URL 打开 `reWriteBatchedInserts=true` | 解释账本改为边算边丢，降低堆占用 |

净算规则、清理未固化结果、解释表的列和约束、接口和前端都不改。

---

## 3. 已锁定的决定

| # | 决定 |
|---|---|
| 1 | 只改这六张表：`mrp_material_plans`、`mrp_plan_elements`、`mrp_lot_steps`、`mrp_exceptions`、`mrp_results`、`order_peggings` |
| 2 | `@SequenceGenerator.allocationSize` 与数据库序列 `INCREMENT` 都是 50。只改注解、不改序列，会主键冲突 |
| 3 | 在 `application.yaml` 显式配置 `hibernate.id.optimizer.pooled.preferred: pooled-lo`。`nextval` 的返回值是这一段的起点，应用在内存里连续发出 50 个 id。不靠未写入配置的默认值 |
| 4 | 号段挂在 `SessionFactory` 的实体生成器上，按 `TenantIdentifierResolver` 返回的租户各存一段。事务结束不清空 |
| 5 | 列上的 `DEFAULT nextval(...)` 保留。Hibernate 插入时显式写 `id`，不走默认值 |
| 6 | `sequenceName` 只写序列名，不写 schema，与现有 `@Table(name = "...")` 一样。三处 JDBC URL 都写 `currentSchema=lychee_erp`，不靠用户名等于 schema 名，也不靠角色上的 `search_path` |
| 7 | 注解必须写出 `allocationSize = 50`。省略 `@SequenceGenerator` 时 Hibernate 的默认步长是 1，每一行一次 `nextval`，比现在的 IDENTITY 更慢 |
| 8 | 批大小常量改名为 `WRITE_BATCH_SIZE`，值仍是 50，与 `jdbc.batch_size`、`allocationSize` 相同。结果和追溯也走这同一个分批。不跨物料攒满 50 行 |
| 9 | 运算仍是一个 `REQUIRES_NEW` 事务。解释仍在运算成功的同一事务里写入，失败一起回滚（[03-explainability.md](./03-explainability.md) 决定 2） |
| 10 | `reWriteBatchedInserts=true` 只加在应用运行用的 JDBC URL 上。SEQUENCE 插入不带 `RETURNING`，驱动可以把一个 batch 收成一条多值 INSERT |
| 11 | 不改序列 `CACHE`。pooled-lo 已经是每 50 个 id 一次 `nextval` |
| 12 | 已有行的 id 不洗。业务单号、追溯的需求/供给类型和 id、解释行里的逻辑 `mrp_result_id` 都不改 |

决定 3 写进 `lychee-erp/src/main/resources/application.yaml` 的 `spring.jpa.properties.hibernate`：

```yaml
id.optimizer.pooled.preferred: pooled-lo
```

`allocationSize > 1` 且注解没有单独指定优化器时用这一项。另一套优化器 `pooled` 把 `nextval` 当成号段上界，再倒推 `lo = hi - allocationSize + 1`。空表第一次 `nextval` 返回 1 时它有兜底，空库测试能过；表里已有数据、例如 `max(id) = 100` 时，`nextval` 返回 101，会从 52 起发号，立刻撞上已有主键。

---

## 4. 取号

`persist()` 时从本进程、本租户的号段取下一个 id，实体上立刻能 `getId()`。真正的 INSERT 等到 `flush()`。`clear()` 只把实体赶出持久化上下文，不会把已经写在对象上的 id 清掉。

`processMaterial` 在 `saveAll` 之后用 `savedResult.getId()` 做追溯、下层需求的 `sourceId`，以及解释行里的 `mrp_result_id`。这个用法保持不变：id 在 `persist()` 时就有，不依赖行已经出现在查询结果里。同一 Session 上的 JPQL 仍会按 `FlushMode.AUTO` 先刷再查。这段代码在 `flush()` 之前不按新 id 做原生查询。

同一个进程、同一个租户里，单行 `save` 和 MRP 的 `saveAll` 共用这一段。销售预测、收货、采购订单明细、工厂订单、报工、计划订单转换里新建 `OrderPegging` 的路径都算。已经有 id 的 `save` 是更新，不取号。

连续新建的消耗方式（序列步长 50，`nextval` 每次前进 50）。下面假设这一次 `nextval` 返回 50。空表按第 5 节 `setval(..., 1, false)` 之后，第一次返回的是 1，号段是 1–50，下一次返回 51，号段是 51–100。

1. 该租户第一次新建：`nextval` 一次。返回 50 时，内存中留下 50–99，这次用 50。
2. 之后每次新建用 51、52……换事务、换 Session、换业务模块都继续用这一段。
3. 用到 99 之后，下一次新建才再 `nextval`，返回 100。内存中留下 100–149。

单行写入不会每次向数据库取 50 个号，也不会每写一行就空出 49 个号。

另一个租户在第一段还没用完时新建，会再 `nextval`，拿到 100–149。前一租户用完 99 之后，下一次 `nextval` 返回 150，留下 150–199。两段来自同一条序列，不重叠。多个应用实例也按这个步长各自取段，同样不重叠。

### 4.1 空号

空号是序列已经划走、但没有变成提交成功的行。

| 情况 | 结果 |
|---|---|
| 进程一直运行，同一租户继续新建 | 号在该租户的当前段内连续。不因为单行写入产生空号 |
| `persist()` 已取号，事务随后回滚 | 这个号不退回游标。下一笔用下一个号。回滚几行空几个号 |
| 进程停止时该租户的段还没用完 | 剩下的尾巴作废。用了 1 个就重启，这段里大约 49 个号不再发出。租户越多、每个租户写得越少，重启留下的空号越多 |
| 旧版本仍在跑、序列步长已经是 50 | 旧的 IDENTITY 每次插入调用一次 `nextval`，id 按 50 递增。与新版本的号段不冲突，只是旧进程每行空出 49 个号 |

这些 id 不展示、不参与业务单号。空号可以接受。不要为了填满号段把 `allocationSize` 改回 1。

---

## 5. 数据库

新 changeset：`lychee-erp/src/main/resources/db/changelog/v2/2026/1211-001-mrp-sequence-allocation.sql`。已发布的 baseline 和 `1129-001-mrp-explainability.sql` 不改。

六条序列各做一次，表和序列必须配对。`setval(..., false)` 让下一次 `nextval` 返回这个值本身；随后把步长改为 50。空表从 1 开始。已有数据的下一段从 `max(id) + 1` 开始，不碰到已有主键。

```sql
SELECT setval(
    'lychee_erp.mrp_exceptions_id_seq',
    COALESCE((SELECT MAX(id) FROM lychee_erp.mrp_exceptions), 0) + 1,
    false);
ALTER SEQUENCE lychee_erp.mrp_exceptions_id_seq INCREMENT BY 50;
```

| 表 | 序列 |
|---|---|
| `mrp_material_plans` | `mrp_material_plans_id_seq` |
| `mrp_plan_elements` | `mrp_plan_elements_id_seq` |
| `mrp_lot_steps` | `mrp_lot_steps_id_seq` |
| `mrp_exceptions` | `mrp_exceptions_id_seq` |
| `mrp_results` | `mrp_results_id_seq` |
| `order_peggings` | `order_peggings_id_seq` |

两条语句放在同一个 changeset 里顺序执行。`SELECT MAX(id)` 到 `setval` 生效之间不能有连接往这张表插入，否则拨过去的号会小于已经写下的 id。`order_peggings` 不只有 MRP 在写。发布步骤见第 9 节。

`INCREMENT BY 50` 已经生效之后，旧版本的 IDENTITY 插入仍能写进去：每次 `nextval` 前进 50，只是跳号，不和按段领取的新进程撞号。这个结论不包括 `setval` 还没跑完的那一段。

文档同步：`system_design/database/sql/schema_tables/PP/` 下五张 MRP 表，以及 `BASIS/order_peggings.sql`。`id bigserial` 和列默认值保持不动。这些文件没有单独的 `CREATE SEQUENCE`，在建表和主键之后补一行，序列名与表对应：

```sql
ALTER SEQUENCE lychee_erp.mrp_exceptions_id_seq INCREMENT BY 50;
```

`PP_schema_design.md` 注明这五张表和 `order_peggings` 的主键由应用按 50 个一组分段领取。

---

## 6. 实体

六张实体同一写法，序列名换成上表。`OrderPegging` 在 `lychee-erp-common`，其余在 `lychee-erp-pp`。

```java
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "mrp_exceptions_id_seq")
@SequenceGenerator(
        name = "mrp_exceptions_id_seq",
        sequenceName = "mrp_exceptions_id_seq",
        allocationSize = 50)
private Long id;
```

`AuditableEntity` 上的审计监听、`DataScopeWriteGuard`、`@TenantId`、`@CreationTimestamp` 保持原样。`@PrePersist` 仍在 `persist()` 时执行，不依赖 INSERT 已经发出。

---

## 7. 引擎

`saveInBatches` 继续「`saveAll` 一段 → `flush()` → `clear()`」。常量改名为 `WRITE_BATCH_SIZE`。SEQUENCE 下，这一段才是一次 JDBC batch。结果和追溯不跨物料合并，凑不满 50 行也按本物料这一批 `flush`。

`persistExplanation` 里的四次 `saveInBatches` 不用改结构。开头的 `detachLoadedEntities()` 删掉。

`processMaterial` 里两处 `saveAll` 改为同一个 `saveInBatches`：

1. 结果分批 `persist`。每批 `flush` + `clear` 之后，`MrpResult` 实例上的 id 仍在。
2. 用这些 id 组装追溯、下层需求和解释草稿。这些步骤只碰已经脱离 Session 的实例和内存草稿，不再往 Session 里放实体。
3. 追溯再分批写入。列表为空时 `saveInBatches` 直接返回，结果那一批已经清过 Session。
4. 删掉 `processMaterial` 末尾的 `detachLoadedEntities()`。两处写入都走 `saveInBatches` 之后，这次调用不再清到新的持久化实体。

`detachLoadedEntities()` 这个方法保留。种子阶段那一次也保留：它丢掉的是加载工厂订单、计划订单时带进 Session 的实体，`saveInBatches` 碰不到这批对象。`cleanupPreviousRunArtifacts` 里的批量删除没有 `clearAutomatically`，Session 里残留的实体也靠这一次清掉，不能删。`supplies.isEmpty()` 直接返回，这一路没有新的持久化实体。`saveInBatches` 每一批结束的那一次是批量边界，保留。`persistExplanation` 开头的那一次同样删掉，进入解释写入前 Session 已经是空的。

一个物料的结果或追溯不足 50 行时，仍然一次 `flush`，不留到下一个物料。Hibernate 按 `jdbc.batch_size` 再切，不需要在引擎里按 50 手工切 SQL。

`order_inserts: true` 已经打开。同一批插入会排在一起。`order_peggings` 对 `mrp_results` 没有外键，结果和追溯谁先落盘都可以。解释表在运算结束时写入，当时结果 id 已经在同一个事务里。

---

## 8. JDBC

在这三处已有的 `currentSchema=lychee_erp` 后面追加 `&reWriteBatchedInserts=true`：`application-local.yaml`、`application-local.example.yaml`、`docker-compose.yml` 的 `SPRING_DATASOURCE_URL`。直接注入 `SPRING_DATASOURCE_URL` 的部署同样带上这两个参数。

驱动只改写 INSERT batch，不改写 UPDATE。目前会批量插入的就是这六张表。其他 IDENTITY 表仍是逐行 INSERT，不受这个参数影响。50 行远低于 PostgreSQL 的 65535 个参数上限。

`datasource-proxy` 拦在 `PreparedStatement.executeBatch()`，位于驱动改写之前。它看得到 Hibernate 发出的 batch，看不到发给 PostgreSQL 的多值 INSERT。Testcontainers 的 URL 不用为这个参数改，除非某条 IT 要断言驱动改写之后的语句。

---

## 9. 发布

`lychee-infra/deploy/docker-compose.yml` 是单容器（`container_name: lychee-backend`）。发布按停旧、再起新。新进程在接受请求之前跑完 changeset，然后再使用新的生成器。

`setval` 执行期间不能有旧进程写入这六张表。旧进程若在 `SELECT MAX(id)` 之后又插入一行，`setval(max + 1)` 会把序列拨到已经用过的号上。`order_peggings` 的写入方还包括销售预测、收货、采购和工厂订单。不要把「新旧进程同时写」放在 Liquibase 还没跑完的窗口里。

`INCREMENT BY 50` 已经生效之后，若仍有旧进程短暂并存：旧进程每次 `nextval` 前进 50，新进程按段领取，主键不冲突。不要在 `setval` 和 `ALTER SEQUENCE` 之间停住。两条语句待在同一个 changeset 里。

---

## 10. 验收

- changeset 之后，六条序列的 `increment` 都是 50，`nextval` 大于该表 `max(id)`。
- 在 `max(id) > 50` 的存量数据上插入，不只用空表。同一事务再插入 60 行 `mrp_exceptions`（或另外五张表之一）：新 id 都大于迁移前的 `max(id)`，主键唯一。空表第一次 `nextval` 返回 1 不能代替这一条。
- `datasource-proxy`（`jdbc.sql`）确认 Hibernate 发出两次 `executeBatch`（50 + 10），同一租户只出现两次 `nextval`。代理把每次 batch 展开成单行 INSERT 参数，这里看不到多值语句。
- PostgreSQL 服务端日志或驱动日志确认 `reWriteBatchedInserts` 把每次 batch 收成一条 `INSERT ... VALUES (...), (...)`。`datasource-proxy` 位于驱动改写之前，不能用来验收这一条。
- 插入一行 `OrderPegging` 并提交，同一进程、同一租户再插入一行：两个 id 相差 1。第二次没有新的 `nextval`。
- 已有 id 的追溯行 `save` 只发 UPDATE，不取新号。
- `processMaterial` 展开出的下层需求、`order_peggings.supply_id`、解释行的 `mrp_result_id` 仍等于刚插入的 `mrp_results.id`。
- 运算中途失败时，结果、追溯、解释一起回滚。回滚后下一次成功插入的 id 可以跳过已取走的号。
- 现有 MRP、计划订单、销售预测、收货、采购的追溯测试保持通过。前端无改动。
