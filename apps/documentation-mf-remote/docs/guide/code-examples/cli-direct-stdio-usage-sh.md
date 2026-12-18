```sh
npx oas3ts convert --mode=stdout --silent=true <<'EOF'
{
  "title": "Account",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "status": { "$ref": "#/$defs/Status" },
    "role": { "enum": ["member", "admin"] }
  },
  "required": ["id", "status"],
  "$defs": {
    "Status": { "enum": ["active", "disabled"] }
  }
}
EOF
```
