#!/usr/bin/env node
import { Command } from "commander";
import fs from "fs/promises";
import path from "path";
import YAML from "js-yaml";
import Ajv from "ajv";
import fetch from "node-fetch";
import { trace } from "@opentelemetry/api";

const program = new Command();
const ajv = new Ajv({ allErrors: true });

async function readConfig(file) {
  const content = await fs.readFile(file, "utf8");
  try { return JSON.parse(content); } catch { return YAML.load(content); }
}

async function lintFile(filePath, schema) {
  const data = await readConfig(filePath);
  const validate = ajv.compile(schema);
  const valid = validate(data);
  return { file: filePath, valid, errors: validate.errors || [] };
}

program
  .command("lint <file>")
  .option("-s, --schema <schema>", "Schema file path")
  .option("--send <url>", "Send results to server")
  .action(async (file, opts) => {
    const tracer = trace.getTracer("dev-linter");
    const span = tracer.startSpan("lint-run");
    try {
      const schema = JSON.parse(await fs.readFile(opts.schema, "utf8"));
      const result = await lintFile(file, schema);
      const output = {
        runId: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...result,
      };

      console.log(result.valid ? "✅ Valid config" : "❌ Invalid config");
      if (result.errors.length) console.table(result.errors.map(e => e.message));

      if (opts.send) {
        await fetch(opts.send, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(output),
        });
        console.log("Sent to server:", opts.send);
      }

      span.setAttribute("lint.valid", result.valid);
      span.end();
    } catch (err) {
      span.recordException(err);
      span.end();
      console.error("Error:", err.message);
    }
  });

program.parse(process.argv);
