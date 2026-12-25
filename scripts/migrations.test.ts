// migrations (scripts/migrations.ts): which migrations remove something without saying so, and what of the Supabase CLI's
// output may reach a public log.
import { describe, expect, it } from "vitest";
import { checkMigrations, forPublicLog, removals } from "./migrations.ts";

describe("removals: what a migration takes away as it runs", () => {
  it.each([
    ["drop table private.a, private.b;", "drop table private.a, private.b"],
    ["DROP  TABLE\n  private.a;", "drop table private.a"],
    ["alter table private.a drop column b;", "alter table private.a drop column b"],
    ["alter table private.a add column c int, drop b;", "alter table private.a add column c int, drop b"],
    ["drop function private.f(text);", "drop function private.f(text)"],
    ["drop view private.v;", "drop view private.v"],
    ["drop materialized view private.v;", "drop materialized view private.v"],
    ["drop schema private cascade;", "drop schema private cascade"],
    ["drop type private.t;", "drop type private.t"],
    ["delete from private.a;", "delete from private.a"],
    ["with old as (select 1) delete from private.a;", "with old as (select 1) delete from private.a"],
    ["truncate private.a;", "truncate private.a"],
    ["do $$ begin delete from private.a; end $$;", "delete from private.a"],
    ["do language plpgsql $x$ begin truncate private.a; end $x$;", "truncate private.a"],
    ["select 1; drop table private.a", "drop table private.a"],
  ])("finds %j", (sql, found) => {
    expect(removals(sql).join("\n").toLowerCase()).toContain(found);
  });

  it.each([
    ["a deletion inside a function, which runs only when called", "create function private.f() returns void language plpgsql as $$ begin delete from private.a; end $$;"],
    ["a comment", "-- drop table private.a;\n/* delete from private.a; */ select 1;"],
    ["a string", "select 'it''s; drop table private.a;';"],
    ["a foreign key's on delete", "alter table private.a add constraint k foreign key (b) references private.c (id) on delete cascade;"],
    ["a constraint", "alter table private.a drop constraint k, add constraint k check (true);"],
    ["a column's default or not null", "alter table private.a alter column b drop default, alter column b drop not null;"],
    ["a policy, a trigger or an index", "drop policy p on private.a; drop trigger t on private.a; drop index private.i;"],
    ["a trigger's event and a policy or a grant for deletes", "create trigger t after insert or delete on private.a execute function private.f(); create policy p on private.a for delete to plor_app using (true); grant delete on private.a to plor_app; revoke delete, truncate on private.a from anon;"],
  ])("passes %s", (_, sql) => {
    expect(removals(sql)).toEqual([]);
  });
});

describe("checkMigrations", () => {
  const file = "20270101000000_x.sql";
  it("names the file and the statement of an undeclared removal", () => {
    expect(checkMigrations([{ file, sql: "drop table private.a;" }])).toEqual([`${file}: "drop table private.a" removes something, and the file has no "-- removes: <what>" line`]);
  });
  it("passes one that says what it removes", () => {
    expect(checkMigrations([{ file, sql: "-- removes: every player's old notes\ndrop table private.a;" }])).toEqual([]);
  });
  it("fails a line that says nothing", () => {
    expect(checkMigrations([{ file, sql: "-- removes:\ndrop table private.a;" }])).toHaveLength(1);
  });
});

describe("forPublicLog", () => {
  it("drops a database error's detail, which can hold a player's row, and keeps the error and the statement", () => {
    const line = String.raw`{"_tag":"Error","error":{"code":"DbPushApplyError","message":"ERROR: duplicate key value violates unique constraint \"u\" (SQLSTATE 23505)\nKey (email)=(ann@example.com) already exists.\nAt statement: 1\ncreate unique index u on private.a (email)"}}`;
    const shown = forPublicLog(line);
    expect(shown).not.toContain("ann@example.com");
    expect(shown).toContain("(SQLSTATE 23505)");
    expect(shown).toContain("create unique index u");
  });
  it("does so in the CLI's plain text too", () => {
    const shown = forPublicLog('ERROR: null value in column "a" (SQLSTATE 23502)\nFailing row contains (ann@example.com, null).\nAt statement: 0\nalter table private.a alter column a set not null\n');
    expect(shown).toBe('ERROR: null value in column "a" (SQLSTATE 23502)\nAt statement: 0\nalter table private.a alter column a set not null\n');
  });
  it("leaves the rest alone", () => {
    const text = "Applying migration 20261225060000_letter_values_reveal.sql...\n";
    expect(forPublicLog(text)).toBe(text);
  });
});
