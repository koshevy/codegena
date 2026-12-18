```sh
# Save the graph payload as JSON
npx oas3ts graph api.json --silent=true > api.graph.json

# Open the graph of a remote specification in the Playground
npx oas3ts graph "https://petstore3.swagger.io/api/v3/openapi.json" --format=web

# Render the graph as SVG with Graphviz
npx oas3ts graph api.json --format=graphviz | dot -Tsvg -o api.svg
```
