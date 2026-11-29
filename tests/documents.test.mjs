import { test } from "node:test";
import assert from "node:assert/strict";
import { DDdocCopyText } from "../public/documents.js";

test("DDdocCopyText copies the document body without the title, and falls back to plain title when empty", () => {
  assert.equal(
    DDdocCopyText("# Daily Prompt(Find Leads)\n\nRead AGENTS.md and discover 10 leads."),
    "Read AGENTS.md and discover 10 leads.",
  );
  assert.equal(
    DDdocCopyText("# Trip plan\n\nDay one\n- pack the camera\n## Day two"),
    "Day one\n- pack the camera\n## Day two",
  );
  assert.equal(DDdocCopyText("# Only a title"), "Only a title");
  assert.equal(DDdocCopyText("# **Bold** title"), "Bold title");
  assert.equal(DDdocCopyText(""), "");
});
