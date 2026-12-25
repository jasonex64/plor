// migrations (scripts/migrations.ts): which migrations remove something without saying so, and what of the Supabase CLI's
// output may reach a public log.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMigrations, forPublicLog, outOfOrder, pushCommand, removals } from "./migrations.ts";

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
    ["alter table private.a rename column b to c;", "alter table private.a rename column b to c"],
    ["alter table private.a rename to z;", "alter table private.a rename to z"],
    ["alter function private.f() rename to g;", "alter function private.f() rename to g"],
    ["alter table private.a set schema public;", "alter table private.a set schema public"],
    ["alter type private.t drop attribute x;", "alter type private.t drop attribute x"],
    ["do $$ begin execute 'drop table private.a'; end $$;", "drop table private.a"],
    ["do $$ begin execute format('alter table private.%I drop column b', 'a'); end $$;", "drop column b"],
    ["do $$ begin execute $q$truncate private.a$q$; end $$;", "truncate private.a"],
    ["do -- tidy up\n$$ begin delete from private.a; end $$;", "delete from private.a"],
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
    ["a constraint's or an index's new name", "alter table private.a rename constraint k to l; alter index private.i rename to j;"],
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
  it("isn't stopped early by a row that holds JSON", () => {
    const shown = forPublicLog(String.raw`{"error":{"message":"ERROR: check \"k\" is violated (SQLSTATE 23514)\nFailing row contains (1, {\"k\": \"v\"}, "}, ann@example.com).\nAt statement: 0\nselect 1"}}`);
    expect(shown).not.toContain("ann@example.com");
    expect(shown).toContain("At statement: 0");
  });
  it("cuts everything after the code when no statement is named", () => {
    expect(forPublicLog("ERROR: x (SQLSTATE 23514)\nFailing row contains (ann@example.com).\nmore")).toBe("ERROR: x (SQLSTATE 23514)");
  });
  it.each([
    'ERROR: invalid input syntax for type integer: "ann@example.com" (SQLSTATE 22P02)\nAt statement: 0\nselect 1',
    String.raw`{"message":"ERROR: invalid input syntax for type integer: \"ann@example.com\" (SQLSTATE 22P02)\nAt statement: 0\nselect 1"}`,
  ])("leaves out the bad value a message quotes: %s", (text) => {
    const shown = forPublicLog(text);
    expect(shown).not.toContain("ann@example.com");
    expect(shown).toContain("invalid input syntax for type integer");
    expect(shown).toContain("(SQLSTATE 22P02)");
    expect(shown).toContain("select 1");
  });
  it("leaves the rest alone", () => {
    const text = "Applying migration 20261225060000_letter_values_reveal.sql...\n";
    expect(forPublicLog(text)).toBe(text);
  });
});

describe("outOfOrder", () => {
  const onMain = ["20270101000000_a.sql", "20270103000000_c.sql"];
  it("names a new file numbered below main's newest", () => {
    expect(outOfOrder([...onMain, "20270102000000_b.sql"], onMain)).toEqual(["20270102000000_b.sql is new but numbered below 20270103000000_c.sql, which is on main: rename it with a number from now"]);
  });
  it("passes a newer one, and a branch that lacks main's newest", () => {
    expect(outOfOrder(["20270101000000_a.sql", "20270104000000_d.sql"], onMain)).toEqual([]);
  });
});

describe("pushCommand", () => {
  const env = { NODE_ENV: "test", SUPABASE_ACCESS_TOKEN: "t", SUPABASE_PROJECT_REF: "ref" } as const;
  it("checks the database's certificate against Supabase's CA, which the CLI doesn't do by itself", () => {
    const made = pushCommand(env).env;
    expect(made.PGSSLMODE).toBe("verify-full");
    expect(existsSync(made.PGSSLROOTCERT!)).toBe(true);
  });
  it("goes to the named project, older files included, and keeps the token out of the arguments", () => {
    expect(pushCommand(env).args).toEqual(["db", "push", "--project-ref", "ref", "--include-all", "--yes"]);
  });
  it.each(["SUPABASE_ACCESS_TOKEN", "SUPABASE_PROJECT_REF"])("refuses without %s", (name) => {
    expect(() => pushCommand({ ...env, [name]: "" })).toThrow("must be set");
  });
});
