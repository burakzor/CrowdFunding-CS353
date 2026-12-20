import { z } from 'zod';

/**
 * Zod building blocks for the Spring Boot DTO fields every domain shares.
 * - BigDecimal is serialized by Jackson as a JSON number; `coerce` also accepts a numeric string.
 * - OffsetDateTime is an ISO-8601 string with an offset, LocalDate is `YYYY-MM-DD`.
 */
export const moneySchema = z.coerce.number();

/** A rate, average or amount the backend sends as `null` when there is no data yet. */
export const nullableMoneySchema = z.union([z.null(), z.coerce.number()]);

export const dateTimeSchema = z.string();

export const localDateSchema = z.string();
