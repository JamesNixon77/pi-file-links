import assert from "node:assert/strict";
import test from "node:test";
import { linkifyHomePaths } from "../extensions/file-links/linkify.ts";

const home = "/Users/james";
const existing = new Set([
	"/Users/james/investigations/7131-quicksell-random-public-id-plan.md",
	"/Users/james/project/file with spaces.md",
]);
const isFile = (path) => existing.has(path);

test("links an existing absolute path under the home directory", () => {
	const path = "/Users/james/investigations/7131-quicksell-random-public-id-plan.md";
	assert.equal(linkifyHomePaths(`See ${path}`, home, isFile), `See [${path}](file://${path})`);
});

test("preserves punctuation and source locations", () => {
	const path = "/Users/james/investigations/7131-quicksell-random-public-id-plan.md";
	assert.equal(
		linkifyHomePaths(`${path}:42:7,`, home, isFile),
		`[${path}](file://${path}):42:7,`,
	);
});

test("turns an inline-code path into a linked code label", () => {
	const path = "/Users/james/investigations/7131-quicksell-random-public-id-plan.md";
	assert.equal(linkifyHomePaths(`Read \`${path}\``, home, isFile), `Read [\`${path}\`](file://${path})`);
});

test("does not alter missing files, paths outside home, existing links, or fenced code", () => {
	const existingPath = "/Users/james/investigations/7131-quicksell-random-public-id-plan.md";
	const input = [
		"/Users/james/missing.md",
		"/Users/other/file.md",
		`[already linked](file://${existingPath})`,
		"```text",
		existingPath,
		"```",
	].join("\n");
	assert.equal(linkifyHomePaths(input, home, isFile), input);
});

test("rejects lexical traversal outside the home directory", () => {
	const path = "/Users/james/../other/file.md";
	assert.equal(linkifyHomePaths(path, home, () => true), path);
});
