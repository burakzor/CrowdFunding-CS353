# Backend – CS353 Crowdfunding Platform

This folder is the BACKEND only. Stack: Spring Boot, PostgreSQL,
Spring JDBC (NamedParameterJdbcTemplate). No ORM: no JPA, Hibernate
or Spring Data. Do not use JdbcClient.

## Hard rules
1. NEVER use git. Do not run any git command (status, add, commit,
   push, pull, checkout, stash, reset, etc.).
2. Feature scope: when told "we are working on feature X", edit files
   ONLY inside features/X/ and its own db/schema file. NEVER edit any
   other feature, common/, config/, security/, views.sql, triggers.sql
   or seed.sql without asking first and getting explicit approval.
   If a change is needed elsewhere, stop and describe it instead.
3. All code, identifiers and comments are in English. Write comments
   only when the code is not self-explanatory.

## Architecture rules
- SQL lives only in repository/ classes, as text blocks with named
  parameters (:name). Never build SQL by string concatenation.
- Map rows with an explicit RowMapper defined as a static final
  field in the repository. Do not use BeanPropertyRowMapper or
  DataClassRowMapper.
- A feature may JOIN any table when reading, but writes to a table
  only through the service of the feature whose schema file
  defines that table.
- @Transactional only on service methods.
- Controllers return DTOs, never models.
- Money is always BigDecimal. Nullable columns use wrapper types
  (Integer, not int).

## Database scripts
Schema files run in numeric order (01 to 12), then views.sql, then
triggers.sql, then seed.sql. A schema file may only reference
tables from files with a lower number.
