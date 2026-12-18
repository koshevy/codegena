```bash
# Preview the changes
npx nx g @my-org/tools:api-types --spec=specs/api.json --outputDirectory=libs/api/src/generated --dry-run

# Regenerate the types
npx nx g @my-org/tools:api-types --spec=specs/api.json --outputDirectory=libs/api/src/generated
```
