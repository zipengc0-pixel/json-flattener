# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zipengc0-pixel/json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/zipengc0-pixel/json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

make.fun bounty entry: https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

Pure Node, no dependencies.

Flatten a JSON array of objects into a deterministic CSV table:

- Nested plain objects flatten with dotted keys (`a.b.c`)
- Arrays stay as compact JSON strings
- `null` / missing fields become empty strings
- All unique column names sorted lexicographically in the header
- Input row order preserved
- RFC 4180 quoting for fields containing commas, quotes, or newlines

## Usage

```sh
node main.mjs < input.json > output.csv
node main.mjs input.json output.csv
node main.mjs   # batch mode: /input/<id>.in -> /output/<id>.out
```

`main.ts` is the same implementation for TypeScript runners
(Node >= 22.18 type stripping); the bounty brief asks for `main.mjs`.

## Sample

Input:

```json
[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]
```

Output:

```csv
active,id,user.age,user.name
,1,30,Ada
true,2,,"Bob, Jr."
```

## Performance notes

Single flatten pass storing flat key/value pairs per row, one column
sort, one index map, pre-escaped string/array cells, array joins
instead of string concatenation. ~17 MB / 100k nested rows convert
in under a second including Node startup on a 4-core box.
